import type { RegisterResponse } from "@shared/api/authContract";
import { ACTIVITY_ACTION } from "@shared/constants/activityLog.const";
import { RATE_LIMIT_RULE } from "@shared/constants/rateLimit.const";
import { SECURITY_EVENT_TYPE } from "@shared/constants/securityEvent.const";
import { USERS_EMAIL_UNIQUE } from "@shared/schema/users.table";
import type { RegisterInput } from "@shared/validation/auth.schema";
import { insertActivity } from "../../audit-log/activityLog.repository";
import { insertSecurityEvent } from "../../audit-log/securityEvent.repository";
import { db } from "../../db/client";
import { isUniqueViolation } from "../../db/dbError";
import type { RequestContext } from "../../lib/requestContext";
import { ipSubject } from "../../rate-limit/clientSubject";
import { consumeOrThrow, tryConsume } from "../../rate-limit/rateLimit.service";
import { hashPassword } from "../../security/password";
import { sendVerificationCodeInBackground } from "./authCodeEmail";
import { emailDomainBlocked, emailTaken } from "./authErrors";
import { findBlockedDomain } from "./blockedEmailDomain.repository";
import { findAccountByEmail, insertProfile, insertUser, type Account } from "./user.repository";

/** `a.b.primjer.com` → isti domen i svi nadređeni, da poddomen ne zaobiđe blokadu. */
function domainCandidates(email: string): string[] {
  const labels = email.slice(email.lastIndexOf("@") + 1).split(".");
  return labels.slice(0, -1).map((_, index) => labels.slice(index).join("."));
}

async function assertDomainAllowed(email: string, context: RequestContext): Promise<void> {
  const domain = await findBlockedDomain(domainCandidates(email));
  if (domain === undefined) return;
  await insertSecurityEvent({ type: SECURITY_EVENT_TYPE.REGISTRATION_BLOCKED, metadata: { email, domain }, context });
  throw emailDomainBlocked();
}

async function createAccount(input: RegisterInput, context: RequestContext): Promise<Account> {
  const passwordHash = await hashPassword(input.password);
  const acceptedAt = new Date();
  try {
    return await db.transaction(async (tx) => {
      const account = await insertUser(tx, {
        email: input.email,
        firstName: input.firstName,
        lastName: input.lastName,
        passwordHash,
        termsAcceptedAt: acceptedAt,
        privacyAcceptedAt: acceptedAt,
      });
      await insertProfile(tx, account.id, {
        phone: input.phone,
        city: input.city,
        birthDate: input.birthDate,
        gender: input.gender,
        socialCategories: input.socialCategories,
      });
      await insertActivity(tx, { userId: account.id, action: ACTIVITY_ACTION.REGISTERED, context });
      return account;
    });
  } catch (error) {
    // Dvije istovremene registracije: provjera prije upisa ih ne vidi, indeks vidi.
    if (isUniqueViolation(error, USERS_EMAIL_UNIQUE)) throw emailTaken();
    throw error;
  }
}

export async function register(input: RegisterInput, context: RequestContext): Promise<RegisterResponse> {
  await consumeOrThrow([{ rule: RATE_LIMIT_RULE.REGISTER_PER_IP, subject: ipSubject(context.ip) }]);
  await assertDomainAllowed(input.email, context);
  if (await findAccountByEmail(db, input.email)) throw emailTaken();

  const account = await createAccount(input, context);

  // Prvi kod računa se u razmak do sljedećeg slanja.
  await tryConsume([{ rule: RATE_LIMIT_RULE.VERIFY_RESEND_COOLDOWN_PER_EMAIL, subject: account.email }]);
  sendVerificationCodeInBackground(account);
  return { email: account.email };
}
