import { ErrorKey } from "@shared/constants/errorKeys.const";
import { RATE_LIMIT_RULE } from "@shared/constants/rateLimit.const";
import { SECURITY_EVENT_TYPE } from "@shared/constants/securityEvent.const";
import { USER_STATUS } from "@shared/constants/user.const";
import type { LoginInput } from "@shared/validation/auth.schema";
import { insertSecurityEvent } from "../../audit-log/securityEvent.repository";
import { db } from "../../db/client";
import type { RequestContext } from "../../lib/requestContext";
import { ipEmailSubject, ipSubject } from "../../rate-limit/clientSubject";
import { limitFailures } from "../../rate-limit/rateLimit.service";
import { verifyPassword } from "../../security/password";
import { recordFailedAttempt } from "../security/failedAttempt.service";
import { accountSuspended, emailNotVerified, invalidCredentials } from "./authErrors";
import { toCurrentUser } from "./currentUser";
import { sendVerificationIfAllowed, type SignedIn } from "./emailVerification.service";
import { startSession } from "./session.service";
import { findAccountByEmail, lockAccount } from "./user.repository";

export async function login(input: LoginInput, context: RequestContext): Promise<SignedIn> {
  return limitFailures(
    [
      { rule: RATE_LIMIT_RULE.LOGIN_FAILED_PER_IP, subject: ipSubject(context.ip) },
      { rule: RATE_LIMIT_RULE.LOGIN_FAILED_PER_IP_EMAIL, subject: ipEmailSubject(context.ip, input.email) },
      { rule: RATE_LIMIT_RULE.LOGIN_FAILED_PER_EMAIL, subject: input.email },
    ],
    [ErrorKey.AUTH.INVALID_CREDENTIALS],
    () => signIn(input, context),
  );
}

async function signIn({ email, password }: LoginInput, context: RequestContext): Promise<SignedIn> {
  const account = await findAccountByEmail(db, email);
  const isPasswordValid = await verifyPassword(password, account?.passwordHash);
  if (!account || !isPasswordValid) {
    await recordFailedAttempt({
      type: SECURITY_EVENT_TYPE.LOGIN_FAILED,
      userId: account?.id,
      metadata: { email },
      context,
    });
    throw invalidCredentials();
  }

  // Stanje računa se otkriva tek poslije tačne lozinke.
  if (account.status === USER_STATUS.SUSPENDED) {
    await insertSecurityEvent(db, {
      type: SECURITY_EVENT_TYPE.SUSPENDED_LOGIN_ATTEMPT,
      userId: account.id,
      metadata: { email },
      context,
    });
    throw accountSuspended();
  }
  if (account.emailVerifiedAt === null) {
    await sendVerificationIfAllowed(account);
    throw emailNotVerified();
  }

  const token = await db.transaction(async (tx) => {
    // Provjera lozinke traje; u međuvremenu je račun mogao biti suspendovan ili je lozinka promijenjena.
    const current = await lockAccount(tx, account.id);
    if (!current || current.passwordHash !== account.passwordHash) throw invalidCredentials();
    if (current.status !== USER_STATUS.ACTIVE) throw accountSuspended();
    return startSession(tx, account.id, context);
  });
  return { token, user: toCurrentUser(account) };
}
