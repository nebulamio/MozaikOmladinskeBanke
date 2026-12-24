import type { CurrentUser } from "@shared/api/authContract";
import { AUTH_CODE_PURPOSE } from "@shared/constants/authCode.const";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { RATE_LIMIT_RULE } from "@shared/constants/rateLimit.const";
import { USER_STATUS } from "@shared/constants/user.const";
import type { VerifyEmailInput } from "@shared/validation/auth.schema";
import { db } from "../../db/client";
import type { RequestContext } from "../../lib/requestContext";
import { runInBackground } from "../../lib/background";
import { ipEmailSubject, ipSubject } from "../../rate-limit/clientSubject";
import { consumeOrThrow, limitFailures, tryConsume, type RateLimit } from "../../rate-limit/rateLimit.service";
import { verifyPassword } from "../../security/password";
import { CODE_CHECK, consumeAuthCode } from "./authCode.service";
import { sendAuthCode, sendVerificationCodeInBackground } from "./authCodeEmail";
import { codeAttemptsExceeded, codeInvalid } from "./authErrors";
import { toCurrentUser } from "./currentUser";
import { startSession } from "./session.service";
import { findAccountByEmail, lockAccount, markEmailVerified, type Account } from "./user.repository";
import { syncVerifiedContact } from "./verifiedContact";

export interface SignedIn {
  token: string;
  user: CurrentUser;
}

const resendLimits = (email: string): RateLimit[] => [
  { rule: RATE_LIMIT_RULE.VERIFY_RESEND_COOLDOWN_PER_EMAIL, subject: email },
  { rule: RATE_LIMIT_RULE.VERIFY_RESEND_PER_EMAIL, subject: email },
  { rule: RATE_LIMIT_RULE.VERIFY_RESEND_PER_EMAIL_DAY, subject: email },
];

/**
 * Ispravan kod potvrđuje email i odmah prijavljuje osobu. Traži se i lozinka iz registracije: ko registruje
 * tuđi email, inače bi zadržao važeću lozinku na računu koji je vlasnik emaila potvrdio.
 */
export async function verifyEmail(input: VerifyEmailInput, context: RequestContext): Promise<SignedIn> {
  return limitFailures(
    [
      { rule: RATE_LIMIT_RULE.VERIFY_FAILED_PER_IP, subject: ipSubject(context.ip) },
      { rule: RATE_LIMIT_RULE.VERIFY_FAILED_PER_IP_EMAIL, subject: ipEmailSubject(context.ip, input.email) },
    ],
    [ErrorKey.AUTH.CODE_INVALID, ErrorKey.AUTH.CODE_ATTEMPTS_EXCEEDED],
    () => verifyCodeAndSignIn(input, context),
  );
}

async function verifyCodeAndSignIn(input: VerifyEmailInput, context: RequestContext): Promise<SignedIn> {
  const found = await findAccountByEmail(db, input.email);
  // Pogrešna lozinka i nepostojeći račun imaju isti odgovor kao pogrešan kod.
  const isPasswordValid = await verifyPassword(input.password, found?.passwordHash);
  if (!found || !isPasswordValid) throw codeInvalid();

  const result = await db.transaction(async (tx) => {
    const account = await lockAccount(tx, found.id);
    const canVerify =
      account?.status === USER_STATUS.ACTIVE &&
      account.emailVerifiedAt === null &&
      account.passwordHash === found.passwordHash;
    if (!canVerify) return { check: CODE_CHECK.INVALID };

    const owner = { userId: account.id, purpose: AUTH_CODE_PURPOSE.EMAIL_VERIFICATION };
    const check = await consumeAuthCode(tx, owner, input.code);
    if (check !== CODE_CHECK.VALID) return { check };

    await markEmailVerified(tx, account.id);
    const token = await startSession(tx, account.id, context);
    return { check, signedIn: { token, user: toCurrentUser(account) } };
  });

  if (result.signedIn) {
    syncVerifiedContact(found.id);
    return result.signedIn;
  }
  throw result.check === CODE_CHECK.ATTEMPTS_EXCEEDED ? codeAttemptsExceeded() : codeInvalid();
}

/** Odgovor je isti za svaki email; račun se traži tek poslije odgovora. */
export async function resendVerification(email: string, context: RequestContext): Promise<void> {
  await consumeOrThrow([
    { rule: RATE_LIMIT_RULE.VERIFY_RESEND_PER_IP, subject: ipSubject(context.ip) },
    ...resendLimits(email),
  ]);
  runInBackground("verification email", async () => {
    const account = await findAccountByEmail(db, email);
    if (account && account.emailVerifiedAt === null && account.status === USER_STATUS.ACTIVE) {
      await sendAuthCode(account, AUTH_CODE_PURPOSE.EMAIL_VERIFICATION);
    }
  });
}

/** Prijava nepotvrđenog računa: novi kod, osim ako je prethodni upravo poslan (on i dalje važi). */
export async function sendVerificationIfAllowed(account: Account): Promise<void> {
  if (!(await tryConsume(resendLimits(account.email)))) return;
  sendVerificationCodeInBackground(account);
}
