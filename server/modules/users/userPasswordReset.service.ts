import { ACCESS_AUDIT_TYPE } from "@shared/constants/accessAudit.const";
import { NOTIFICATION_ACTION, NOTIFICATION_VARIABLE } from "@shared/constants/notification.const";
import { NEW_PASSWORD_PATH, PASSWORD_RESET_LINK_PARAM } from "@shared/constants/passwordResetLink.const";
import { USER_STATUS } from "@shared/constants/user.const";
import { env } from "../../config/env";
import { db } from "../../db/client";
import { describeError } from "../../errors/describeError";
import { notify } from "../../notifications/notify";
import { insertAccessAudit } from "../access/accessAudit.repository";
import { issueResetLinkToken } from "../auth/authCode.service";
import { lockAccount } from "../auth/user.repository";
import { resetEmailNotSent, userNotFound, userSuspended } from "./usersErrors";

function resetLink(token: string): string {
  const url = new URL(NEW_PASSWORD_PATH, env.APP_ORIGIN);
  // Iza `#`: taj dio adrese browser ne šalje serveru, pa token ne ostaje u dnevnicima pristupa.
  url.hash = new URLSearchParams({ [PASSWORD_RESET_LINK_PARAM]: token }).toString();
  return url.href;
}

/**
 * Šalje osobi link za novu lozinku (kao stari sistem). Trenutna lozinka i prijave ostaju dok osoba ne postavi novu.
 * Odgovor čeka slanje: admin mora znati da email nije otišao.
 */
export async function sendPasswordResetLink(actorId: number, userId: number): Promise<void> {
  const { account, token } = await db.transaction(async (tx) => {
    const locked = await lockAccount(tx, userId);
    if (!locked) throw userNotFound();
    // Suspendovan račun novu lozinku ne bi mogao ni postaviti.
    if (locked.status !== USER_STATUS.ACTIVE) throw userSuspended();
    return { account: locked, token: await issueResetLinkToken(tx, userId) };
  });

  // Dok email nije potvrđen, ime je mogao upisati bilo ko (isto pravilo kao za kod iz emaila).
  const recipientName = account.emailVerifiedAt === null ? "" : `${account.firstName} ${account.lastName}`;
  try {
    await notify(NOTIFICATION_ACTION.PASSWORD_RESET_BY_ADMIN, {
      recipient: { userId: account.id, email: account.email },
      values: {
        [NOTIFICATION_VARIABLE.RECIPIENT_NAME]: recipientName,
        [NOTIFICATION_VARIABLE.RESET_LINK]: resetLink(token),
      },
    });
  } catch (error) {
    console.error("Password reset email failed:", describeError(error));
    throw resetEmailNotSent();
  }
  // Tek poslije slanja, da historija ne tvrdi da je otišao email koji nije.
  await db.transaction((tx) =>
    insertAccessAudit(tx, { type: ACCESS_AUDIT_TYPE.USER_PASSWORD_RESET_SENT, actorId, userId, details: {} }),
  );
}
