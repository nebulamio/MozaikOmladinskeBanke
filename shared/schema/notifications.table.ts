import { sql } from "drizzle-orm";
import { check, foreignKey, index, integer, pgTable, primaryKey, text, varchar } from "drizzle-orm/pg-core";
import { LOCALES, type Locale } from "../constants/locale.const";
import {
  NOTIFICATION_ACTION,
  NOTIFICATION_EMAIL_STATUS,
  NOTIFICATION_SUBJECT_MAX_LENGTH,
  type NotificationAction,
  type NotificationEmailStatus,
} from "../constants/notification.const";
import { auditColumns } from "./audit";
import { isNotBlank, isOneOf, textLiteral } from "./sqlConstraint";
import { createdAt, timestamptz } from "./timestamps";
import { users } from "./users.table";

/** Jedan šablon po akciji; tekst je po jeziku u `notification_template_texts`. */
export const notificationTemplates = pgTable(
  "notification_templates",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    action: text("action").$type<NotificationAction>().notNull().unique("notification_templates_action_unique"),
    ...auditColumns(),
  },
  (table) => [check("notification_templates_action_check", isOneOf(table.action, Object.values(NOTIFICATION_ACTION)))],
);

/** Prazan `updated_by` = tekst niko nije mijenjao, pa ga start servera drži jednakim početnom. */
export const notificationTemplateTexts = pgTable(
  "notification_template_texts",
  {
    templateId: integer("template_id").notNull(),
    locale: text("locale").$type<Locale>().notNull(),
    subject: varchar("subject", { length: NOTIFICATION_SUBJECT_MAX_LENGTH }).notNull(),
    bodyHtml: text("body_html").notNull(),
    /** Raste sa svakom izmjenom; po njoj server odbija izmjenu nastalu na starom tekstu. */
    version: integer("version").notNull().default(1),
    ...auditColumns(),
  },
  (table) => [
    primaryKey({ columns: [table.templateId, table.locale] }),
    // Ime je zadano jer je automatsko duže od 63 znaka, koliko Postgres čuva.
    foreignKey({
      columns: [table.templateId],
      foreignColumns: [notificationTemplates.id],
      name: "notification_template_texts_template_id_fk",
    }).onDelete("cascade"),
    check("notification_template_texts_locale_check", isOneOf(table.locale, Object.values(LOCALES))),
    check("notification_template_texts_subject_not_blank_check", isNotBlank(table.subject)),
    check("notification_template_texts_body_not_blank_check", isNotBlank(table.bodyHtml)),
    check("notification_template_texts_version_check", sql`${table.version} >= 1`),
  ],
);

/** Dnevnik slanja: jedan red po emailu, s kodom uvijek maskiranim; čuva se NOTIFICATION_EMAIL_RETENTION_DAYS dana. */
export const notificationEmails = pgTable(
  "notification_emails",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    action: text("action").$type<NotificationAction>().notNull(),
    /** Prazno: šablon nije bio u bazi, pa je poslan početni tekst iz koda. */
    templateId: integer("template_id").references(() => notificationTemplates.id, { onDelete: "set null" }),
    // CASCADE važi samo za fizičko brisanje osobe (inače se osoba briše postavljanjem deleted_at).
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** Adresa na koju je poslano; osoba je kasnije može promijeniti. */
    email: text("email").notNull(),
    subject: varchar("subject", { length: NOTIFICATION_SUBJECT_MAX_LENGTH }).notNull(),
    /** Cijeli email s okvirom, kako je poslan. */
    bodyHtml: text("body_html").notNull(),
    status: text("status").$type<NotificationEmailStatus>().notNull().default(NOTIFICATION_EMAIL_STATUS.SENDING),
    lastError: text("last_error"),
    /** Oznaka poruke u Brevu; prazna u razvoju, gdje email ide u konzolu. */
    providerMessageId: text("provider_message_id"),
    sentAt: timestamptz("sent_at"),
    createdAt: createdAt(),
  },
  (table) => [
    check("notification_emails_action_check", isOneOf(table.action, Object.values(NOTIFICATION_ACTION))),
    check("notification_emails_status_check", isOneOf(table.status, Object.values(NOTIFICATION_EMAIL_STATUS))),
    check(
      "notification_emails_sent_at_check",
      sql`(${table.status} = ${textLiteral(NOTIFICATION_EMAIL_STATUS.SENT)}) = (${table.sentAt} IS NOT NULL)`,
    ),
    check(
      "notification_emails_last_error_check",
      sql`(${table.status} = ${textLiteral(NOTIFICATION_EMAIL_STATUS.FAILED)}) = (${table.lastError} IS NOT NULL)`,
    ),
    // Brisanje zapisa starijih od roka čuvanja.
    index("notification_emails_created_at_idx").on(table.createdAt),
  ],
);
