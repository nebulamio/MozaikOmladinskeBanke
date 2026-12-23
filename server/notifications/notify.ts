import { DEFAULT_LOCALE } from "@shared/constants/locale.const";
import { sendEmail } from "./email/emailSender";
import type { NotificationAction } from "./notificationAction.const";
import { renderCodeEmail, type CodeEmailData } from "./templates/codeEmail";
import { notificationTemplates } from "./templates";

/** Jedini ulaz za obavijesti. U fazi 2 se mijenja unutrašnjost, pozivi ostaju isti. */
export async function notify(action: NotificationAction, data: CodeEmailData): Promise<void> {
  const copy = notificationTemplates[DEFAULT_LOCALE][action](data);
  await sendEmail({
    to: data.to,
    subject: copy.subject,
    html: renderCodeEmail(DEFAULT_LOCALE, copy, data.code),
    preview: `${action} ${data.code}`,
  });
}
