import { AUTH_CODE_PURPOSE } from "@shared/constants/authCode.const";
import { RATE_LIMIT_RULE } from "@shared/constants/rateLimit.const";
import { USER_STATUS } from "@shared/constants/user.const";
import type { ResetPasswordInput } from "@shared/validation/auth.schema";
import { db } from "../../db/client";
import type { RequestContext } from "../../lib/requestContext";
import { runInBackground } from "../../lib/background";
import { ipSubject } from "../../rate-limit/clientSubject";
import { consumeOrThrow, tryConsume } from "../../rate-limit/rateLimit.service";
import { hashPassword } from "../../security/password";
import { deleteUserAuthCodes } from "./authCode.repository";
import { CODE_CHECK, consumeAuthCode } from "./authCode.service";
import { sendAuthCode } from "./authCodeEmail";
import { codeInvalid } from "./authErrors";
import { deleteUserSessions } from "./session.repository";
import { findAccountByEmail, lockAccount, markEmailVerified, updatePassword } from "./user.repository";
import { syncVerifiedContact } from "./verifiedContact";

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

  const result = await db.transaction(async (tx) => {
    const account = await lockAccount(tx, found.id);
    if (!account || account.status !== USER_STATUS.ACTIVE) return null;
    const owner = { userId: account.id, purpose: AUTH_CODE_PURPOSE.PASSWORD_RESET };
    if ((await consumeAuthCode(tx, owner, input.code)) !== CODE_CHECK.VALID) return null;

    await updatePassword(tx, account.id, passwordHash);
    // Kod je stigao na taj email, pa je i email potvrđen.
    await markEmailVerified(tx, account.id);
    await deleteUserAuthCodes(tx, account.id);
    await deleteUserSessions(tx, account.id);
    return { isNewlyVerified: account.emailVerifiedAt === null };
  });
  if (!result) throw codeInvalid();
  if (result.isNewlyVerified) syncVerifiedContact(found.id);
}
