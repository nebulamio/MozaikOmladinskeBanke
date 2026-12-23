import { DEFAULT_LOCALE } from "@shared/constants/locale.const";
import type { ActionVariable, NotificationAction } from "@shared/constants/notification.const";
import { db } from "../db/client";
import { describeError } from "../errors/describeError";
import { sendEmail } from "./email/emailSender";
import { maskSecrets, renderEmail, type TemplateValues } from "./email/renderEmail";
import { findTemplate, insertEmail, markEmailFailed, markEmailSent } from "./notifications.repository";
import { getDefaultTemplate } from "./templates/defaultTemplate";

export interface Recipient {
  userId: number;
  email: string;
}

export interface Notification<Action extends NotificationAction> {
  recipient: Recipient;
  /** Sve varijable akcije su obavezne; prazan tekst se u emailu izostavlja. */
  values: Record<ActionVariable<Action>, string>;
}

/** Email o računu mora otići i kad šabloni ili dnevnik zakažu, pa se njihova greška samo loguje. */
async function orNull<Result>(label: string, task: () => Promise<Result>): Promise<Result | null> {
  try {
    return await task();
  } catch (error) {
    console.error(`Notification step failed (${label}):`, describeError(error));
    return null;
  }
}

/** Jedini ulaz za obavijesti: tekst iz šablona, zapis u dnevnik s maskiranim kodom, pa slanje. */
export async function notify<Action extends NotificationAction>(
  action: Action,
  { recipient, values }: Notification<Action>,
): Promise<void> {
  const template = await orNull("template", () => findTemplate(db, action, DEFAULT_LOCALE));
  const text = template ?? getDefaultTemplate(action, DEFAULT_LOCALE);
  const templateValues: TemplateValues = values;

  const logged = renderEmail(text, maskSecrets(templateValues), DEFAULT_LOCALE);
  const emailId = await orNull("log", () =>
    insertEmail(db, {
      action,
      templateId: template?.id ?? null,
      userId: recipient.userId,
      email: recipient.email,
      subject: logged.subject,
      bodyHtml: logged.html,
    }),
  );

  let messageId: string | null;
  try {
    messageId = await sendEmail({
      to: recipient.email,
      ...renderEmail(text, templateValues, DEFAULT_LOCALE),
      preview: `${action} ${JSON.stringify(values)}`,
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    if (emailId !== null) await orNull(`failed, email ${emailId}`, () => markEmailFailed(db, emailId, reason));
    throw error;
  }
  if (emailId !== null) {
    await orNull(`sent, email ${emailId}, message ${messageId}`, () => markEmailSent(db, emailId, messageId));
  }
}
