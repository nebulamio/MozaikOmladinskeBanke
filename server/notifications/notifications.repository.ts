import { and, eq, isNull, lte, ne, or, sql } from "drizzle-orm";
import type { Locale } from "@shared/constants/locale.const";
import { NOTIFICATION_EMAIL_STATUS, type NotificationAction } from "@shared/constants/notification.const";
import { DELETED_USER } from "@shared/constants/user.const";
import { notificationEmails, notificationTemplates, notificationTemplateTexts } from "@shared/schema/index";
import type { DbExecutor, Transaction } from "../db/client";
import { minutesInterval } from "../db/interval";
import type { TemplateTextInput } from "@shared/validation/notification.schema";

type NewEmail = Pick<
  typeof notificationEmails.$inferInsert,
  "action" | "templateId" | "userId" | "email" | "subject" | "bodyHtml"
>;

export async function findTemplate(executor: DbExecutor, action: NotificationAction, locale: Locale) {
  const [template] = await executor
    .select({
      id: notificationTemplates.id,
      subject: notificationTemplateTexts.subject,
      bodyHtml: notificationTemplateTexts.bodyHtml,
    })
    .from(notificationTemplates)
    .innerJoin(notificationTemplateTexts, eq(notificationTemplateTexts.templateId, notificationTemplates.id))
    .where(and(eq(notificationTemplates.action, action), eq(notificationTemplateTexts.locale, locale)));
  return template;
}

/** Dodaje šablon i početni tekst koji nedostaju; postojeće ne mijenja. */
export async function ensureTemplate(
  tx: Transaction,
  action: NotificationAction,
  locale: Locale,
  text: TemplateTextInput,
): Promise<void> {
  await tx.insert(notificationTemplates).values({ action }).onConflictDoNothing();
  const templateId = await findTemplateId(tx, action);
  await tx.insert(notificationTemplateTexts).values({ templateId, locale, ...text }).onConflictDoNothing();
}

/** Osvježava početni tekst; tekst koji je mijenjala osoba ostaje. */
export async function refreshTemplateText(
  tx: Transaction,
  action: NotificationAction,
  locale: Locale,
  text: TemplateTextInput,
): Promise<void> {
  await tx
    .update(notificationTemplateTexts)
    .set({ ...text, version: sql`${notificationTemplateTexts.version} + 1` })
    .where(
      and(
        eq(notificationTemplateTexts.templateId, await findTemplateId(tx, action)),
        eq(notificationTemplateTexts.locale, locale),
        isNull(notificationTemplateTexts.updatedBy),
        or(ne(notificationTemplateTexts.subject, text.subject), ne(notificationTemplateTexts.bodyHtml, text.bodyHtml)),
      ),
    );
}

async function findTemplateId(tx: Transaction, action: NotificationAction): Promise<number> {
  const [template] = await tx
    .select({ id: notificationTemplates.id })
    .from(notificationTemplates)
    .where(eq(notificationTemplates.action, action));
  if (!template) throw new Error(`Notification template is missing: ${action}`);
  return template.id;
}

export async function insertEmail(executor: DbExecutor, email: NewEmail): Promise<number> {
  const [row] = await executor.insert(notificationEmails).values(email).returning({ id: notificationEmails.id });
  if (!row) throw new Error("Notification email insert returned no row");
  return row.id;
}

export async function markEmailSent(executor: DbExecutor, id: number, providerMessageId: string | null): Promise<void> {
  await executor
    .update(notificationEmails)
    .set({ status: NOTIFICATION_EMAIL_STATUS.SENT, sentAt: sql`now()`, providerMessageId, lastError: null })
    .where(eq(notificationEmails.id, id));
}

export async function markEmailFailed(executor: DbExecutor, id: number, lastError: string): Promise<void> {
  await executor
    .update(notificationEmails)
    .set({ status: NOTIFICATION_EMAIL_STATUS.FAILED, lastError })
    .where(eq(notificationEmails.id, id));
}

/** Emailovi čije je slanje prekinuo pad servera. */
export async function failInterruptedEmails(executor: DbExecutor, olderThanMinutes: number, lastError: string): Promise<number> {
  const result = await executor
    .update(notificationEmails)
    .set({ status: NOTIFICATION_EMAIL_STATUS.FAILED, lastError })
    .where(
      and(
        eq(notificationEmails.status, NOTIFICATION_EMAIL_STATUS.SENDING),
        lte(notificationEmails.createdAt, sql`now() - ${minutesInterval(olderThanMinutes)}`),
      ),
    );
  return result.rowCount ?? 0;
}

/** Poslije brisanja računa: u dnevniku ostaje da je email poslan, ali bez adrese, naslova i teksta (šablon u njih može staviti ime). */
export async function anonymiseUserEmails(tx: Transaction, userId: number): Promise<void> {
  await tx
    .update(notificationEmails)
    .set({ email: DELETED_USER.email(userId), subject: "", bodyHtml: "" })
    .where(eq(notificationEmails.userId, userId));
}
