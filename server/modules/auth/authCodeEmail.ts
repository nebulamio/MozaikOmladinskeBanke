import { AUTH_CODE_PURPOSE, AUTH_CODE_TTL_MINUTES, type AuthCodePurpose } from "@shared/constants/authCode.const";
import { db } from "../../db/client";
import { runInBackground } from "../../lib/background";
import { NOTIFICATION_ACTION, type NotificationAction } from "../../notifications/notificationAction.const";
import { notify } from "../../notifications/notify";
import { issueAuthCode } from "./authCode.service";
import type { Account } from "./user.repository";

const ACTION_BY_PURPOSE: Record<AuthCodePurpose, NotificationAction> = {
  [AUTH_CODE_PURPOSE.EMAIL_VERIFICATION]: NOTIFICATION_ACTION.ACCOUNT_VERIFICATION,
  [AUTH_CODE_PURPOSE.PASSWORD_RESET]: NOTIFICATION_ACTION.PASSWORD_RESET_REQUESTED,
};

/** Pravi novi kod (stari prestaje važiti) i šalje ga na email računa. */
export async function sendAuthCode(
  account: Account,
  purpose: AuthCodePurpose,
): Promise<void> {
  const code = await issueAuthCode(db, { userId: account.id, purpose });
  await notify(ACTION_BY_PURPOSE[purpose], {
    to: account.email,
    firstName: account.emailVerifiedAt === null ? null : account.firstName,
    code,
    ttlMinutes: AUTH_CODE_TTL_MINUTES,
  });
}

export function sendVerificationCodeInBackground(account: Account): void {
  runInBackground("verification email", () => sendAuthCode(account, AUTH_CODE_PURPOSE.EMAIL_VERIFICATION));
}
