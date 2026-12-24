import { AUTH_CODE_PURPOSE, type TypedCodePurpose } from "@shared/constants/authCode.const";
import { NOTIFICATION_ACTION, NOTIFICATION_VARIABLE } from "@shared/constants/notification.const";
import { db } from "../../db/client";
import { runInBackground } from "../../lib/background";
import { notify, type Recipient } from "../../notifications/notify";
import { issueAuthCode } from "./authCode.service";
import type { Account } from "./user.repository";

const SEND_BY_PURPOSE: Record<TypedCodePurpose, (recipient: Recipient, name: string, code: string) => Promise<void>> = {
  [AUTH_CODE_PURPOSE.EMAIL_VERIFICATION]: (recipient, name, code) =>
    notify(NOTIFICATION_ACTION.ACCOUNT_VERIFICATION, {
      recipient,
      values: { [NOTIFICATION_VARIABLE.RECIPIENT_NAME]: name, [NOTIFICATION_VARIABLE.VERIFICATION_CODE]: code },
    }),
  [AUTH_CODE_PURPOSE.PASSWORD_RESET]: (recipient, name, code) =>
    notify(NOTIFICATION_ACTION.PASSWORD_RESET_REQUESTED, {
      recipient,
      values: { [NOTIFICATION_VARIABLE.RECIPIENT_NAME]: name, [NOTIFICATION_VARIABLE.RESET_CODE]: code },
    }),
};

/** Pravi novi kod (stari prestaje važiti) i šalje ga na email računa. */
export async function sendAuthCode(
  account: Account,
  purpose: TypedCodePurpose,
): Promise<void> {
  const code = await issueAuthCode(db, { userId: account.id, purpose });
  // Dok email nije potvrđen, ime je mogao upisati bilo ko, pa bi email nosio tuđu poruku.
  const recipientName = account.emailVerifiedAt === null ? "" : `${account.firstName} ${account.lastName}`;
  await SEND_BY_PURPOSE[purpose]({ userId: account.id, email: account.email }, recipientName, code);
}

export function sendVerificationCodeInBackground(account: Account): void {
  runInBackground("verification email", () => sendAuthCode(account, AUTH_CODE_PURPOSE.EMAIL_VERIFICATION));
}
