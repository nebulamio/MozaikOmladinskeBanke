import { AUTH_CODE_PURPOSE } from "@shared/constants/authCode.const";
import { RATE_LIMIT_RULE } from "@shared/constants/rateLimit.const";
import { USER_STATUS } from "@shared/constants/user.const";
import type { ResetPasswordByLinkInput, ResetPasswordInput } from "@shared/validation/auth.schema";
import { db, type Transaction } from "../../db/client";
import type { RequestContext } from "../../lib/requestContext";
import { runInBackground } from "../../lib/background";
import { ipSubject } from "../../rate-limit/clientSubject";
import { consumeOrThrow, tryConsume } from "../../rate-limit/rateLimit.service";
import { hashPassword } from "../../security/password";
import { deleteUserAuthCodes } from "./authCode.repository";
import { CODE_CHECK, consumeAuthCode, consumeResetLinkToken, isResetLinkTokenValid, parseResetLinkToken } from "./authCode.service";
import { sendAuthCode } from "./authCodeEmail";
import { codeInvalid, resetLinkInvalid } from "./authErrors";
import { deleteUserSessions } from "./session.repository";
import {
  discardUnverifiedRegistration,
  findAccount,
  findAccountByEmail,
  lockAccount,
  markEmailVerified,
  updatePassword,
  type Account,
} from "./user.repository";

/** Odgovor i njegovo trajanje su isti za svaki email; račun se traži tek poslije odgovora. */
export async function requestPasswordReset(email: string, context: RequestContext): Promise<void> {
  await consumeOrThrow([{ rule: RATE_LIMIT_RULE.PASSWORD_FORGOT_PER_IP, subject: ipSubject(context.ip) }]);
  runInBackground("password reset email", async () => {
    const account = await findAccountByEmail(db, email);
    if (!account || account.status !== USER_STATUS.ACTIVE) return;
    const subject = String(account.id);
    const isAllowed = await tryConsume([
      { rule: RATE_LIMIT_RULE.PASSWORD_FORGOT_PER_USER_MINUTE, subject },
      { rule: RATE_LIMIT_RULE.PASSWORD_FORGOT_PER_USER_HOUR, subject },
    ]);
    if (isAllowed) await sendAuthCode(account, AUTH_CODE_PURPOSE.PASSWORD_RESET);
  });
}

/** Nova lozinka gasi sve sesije osobe. Svaki neuspjeh ima isti odgovor, da se ne otkrije račun. */
export async function resetPassword(input: ResetPasswordInput, context: RequestContext): Promise<void> {
  await consumeOrThrow([{ rule: RATE_LIMIT_RULE.PASSWORD_RESET_PER_IP, subject: ipSubject(context.ip) }]);
  // Prije traženja računa, da odgovor traje jednako i kad račun ne postoji.
  const passwordHash = await hashPassword(input.password);
  const found = await findAccountByEmail(db, input.email);
  if (!found) throw codeInvalid();

  const isReset = await setNewPassword(found.id, passwordHash, async (tx, account) => {
    const owner = { userId: account.id, purpose: AUTH_CODE_PURPOSE.PASSWORD_RESET };
    return (await consumeAuthCode(tx, owner, input.code)) === CODE_CHECK.VALID;
  });
  if (!isReset) throw codeInvalid();
}

/** Provjera pri otvaranju linka, da osoba ne upisuje lozinku uzalud. Svaki neuspjeh ima isti odgovor. */
export async function checkResetLink(rawToken: string | undefined, context: RequestContext): Promise<void> {
  await consumeOrThrow([{ rule: RATE_LIMIT_RULE.PASSWORD_RESET_LINK_CHECK_PER_IP, subject: ipSubject(context.ip) }]);
  const token = rawToken === undefined ? undefined : parseResetLinkToken(rawToken);
  if (!token || !(await isResetLinkTokenValid(db, token))) throw resetLinkInvalid();
  const account = await findAccount(db, token.userId);
  if (account?.status !== USER_STATUS.ACTIVE) throw resetLinkInvalid();
}

/** Link koji je osobi poslao system admin; ishod je isti kao kod koda iz emaila. */
export async function resetPasswordByLink(input: ResetPasswordByLinkInput, context: RequestContext): Promise<void> {
  await consumeOrThrow([{ rule: RATE_LIMIT_RULE.PASSWORD_RESET_PER_IP, subject: ipSubject(context.ip) }]);
  const passwordHash = await hashPassword(input.password);
  const token = parseResetLinkToken(input.token);
  const isReset =
    token !== undefined && (await setNewPassword(token.userId, passwordHash, (tx) => consumeResetLinkToken(tx, token)));
  if (!isReset) throw resetLinkInvalid();
}

/** Upisuje lozinku ako `consumeProof` potvrdi dokaz (kod ili token) nad zaključanim aktivnim računom. */
async function setNewPassword(
  userId: number,
  passwordHash: string,
  consumeProof: (tx: Transaction, account: Account) => Promise<boolean>,
): Promise<boolean> {
  return db.transaction(async (tx) => {
    const account = await lockAccount(tx, userId);
    if (!account || account.status !== USER_STATUS.ACTIVE) return false;
    if (!(await consumeProof(tx, account))) return false;

    // Registraciju s ovim emailom mogao je započeti neko drugi; vlasnik emaila podatke upisuje sam, na „Dopuni podatke“.
    if (account.emailVerifiedAt === null) await discardUnverifiedRegistration(tx, account.id);

    await updatePassword(tx, account.id, passwordHash);
    // Dokaz je stigao na taj email, pa je i email potvrđen.
    await markEmailVerified(tx, account.id);
    await deleteUserAuthCodes(tx, account.id);
    await deleteUserSessions(tx, account.id);
    return true;
  });
}
