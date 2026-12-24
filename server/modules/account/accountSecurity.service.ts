import { ErrorKey } from "@shared/constants/errorKeys.const";
import { RATE_LIMIT_RULE } from "@shared/constants/rateLimit.const";
import { USER_STATUS } from "@shared/constants/user.const";
import type { ChangePasswordInput } from "@shared/validation/account.schema";
import { db, type Transaction } from "../../db/client";
import { limitFailures } from "../../rate-limit/rateLimit.service";
import { hashPassword, verifyPassword } from "../../security/password";
import { deleteUserAuthCodes } from "../auth/authCode.repository";
import { deleteOtherUserSessions } from "../auth/session.repository";
import { findAccount, isSystemAdmin, updatePassword, type Account } from "../auth/user.repository";
import { applyUserStatus } from "../users/users.service";
import { passwordIncorrect, systemAdminLocked } from "./accountErrors";
import { lockActiveAccount } from "./activeAccount";

const PASSWORD_FAILURE_KEYS = [ErrorKey.ACCOUNT.PASSWORD_INCORRECT];

/**
 * Radnja nad vlastitim računom koju osoba potvrđuje lozinkom. Pogrešna lozinka se broji po osobi,
 * da ostavljena prijava ne posluži za pogađanje; zaustavljen zahtjev ne stiže ni do provjere lozinke.
 */
function limitPasswordFailures(userId: number, attempt: () => Promise<void>): Promise<void> {
  return limitFailures(
    [{ rule: RATE_LIMIT_RULE.ACCOUNT_PASSWORD_FAILED_PER_USER, subject: String(userId) }],
    PASSWORD_FAILURE_KEYS,
    attempt,
  );
}

async function confirmPassword(userId: number, password: string): Promise<Account> {
  const account = await findAccount(db, userId);
  if (!(await verifyPassword(password, account?.passwordHash)) || !account) throw passwordIncorrect();
  return account;
}

/** Provjera lozinke traje, pa se račun ponovo čita i zaključava; `change` dobija to stanje. */
async function changeConfirmedAccount(
  confirmed: Account,
  change: (tx: Transaction, account: Account) => Promise<void>,
): Promise<void> {
  await db.transaction(async (tx) => {
    const current = await lockActiveAccount(tx, confirmed.id);
    if (current.passwordHash !== confirmed.passwordHash) throw passwordIncorrect();
    await change(tx, current);
  });
}

/** Nova lozinka gasi ostale sesije i kodove; sesija iz koje je promijenjena ostaje. */
export async function changePassword(
  session: { userId: number; sessionId: number },
  input: ChangePasswordInput,
): Promise<void> {
  const { userId, sessionId } = session;
  await limitPasswordFailures(userId, async () => {
    const account = await confirmPassword(userId, input.currentPassword);
    // Heširanje traje: ide tek poslije tačne lozinke, a prije transakcije.
    const passwordHash = await hashPassword(input.password);
    await changeConfirmedAccount(account, async (tx) => {
      await updatePassword(tx, userId, passwordHash);
      await deleteUserAuthCodes(tx, userId);
      await deleteOtherUserSessions(tx, userId, sessionId);
    });
  });
}

/** Račun postaje suspendovan, kao kad ga suspenduje system admin; vraća ga system admin. */
export async function deactivateOwnAccount(userId: number, password: string): Promise<void> {
  // System admin je jedini i baza ne dozvoljava da bude suspendovan.
  if (await isSystemAdmin(db, userId)) throw systemAdminLocked();
  await limitPasswordFailures(userId, async () => {
    const account = await confirmPassword(userId, password);
    await changeConfirmedAccount(account, (tx, current) =>
      applyUserStatus(tx, userId, current, USER_STATUS.SUSPENDED),
    );
  });
}
