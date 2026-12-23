import { check, integer, pgTable, text, unique, uuid, varchar } from "drizzle-orm/pg-core";
import {
  SUPPORT_ATTACHMENT_MAX_COUNT,
  SUPPORT_ATTACHMENT_NAME_MAX_LENGTH,
  SUPPORT_MESSAGE_MAX_LENGTH,
  SUPPORT_SUBJECT_MAX_LENGTH,
  SUPPORT_TICKET_CATEGORY,
  type SupportTicketCategory,
} from "../constants/support.const";
import { EMAIL_MAX_LENGTH } from "../constants/user.const";
import { isBetween, isLowercase, isNotBlank, isOneOf } from "./sqlConstraint";
import { createdAt } from "./timestamps";
import { users } from "./users.table";

/** Poruke iz obrasca „Kontaktiraj nas“. Poruka se poslije slanja ne mijenja. */
export const supportTickets = pgTable(
  "support_tickets",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    /** Prazno: poruku je poslao posjetilac bez prijave. Osobe se ne brišu fizički, pa je RESTRICT siguran. */
    userId: integer("user_id").references(() => users.id, { onDelete: "restrict" }),
    /** Adresa za odgovor; prijavljenoj osobi email računa u trenutku slanja. */
    email: varchar("email", { length: EMAIL_MAX_LENGTH }).notNull(),
    category: text("category").$type<SupportTicketCategory>().notNull(),
    subject: varchar("subject", { length: SUPPORT_SUBJECT_MAX_LENGTH }).notNull(),
    message: varchar("message", { length: SUPPORT_MESSAGE_MAX_LENGTH }).notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    check("support_tickets_category_check", isOneOf(table.category, Object.values(SUPPORT_TICKET_CATEGORY))),
    check("support_tickets_email_lowercase_check", isLowercase(table.email)),
    check("support_tickets_subject_not_blank_check", isNotBlank(table.subject)),
    check("support_tickets_message_not_blank_check", isNotBlank(table.message)),
  ],
);

/** Slike uz poruku. Fajl je u skladištu pod ključem izvedenim iz id-ja i nije javan. */
export const supportTicketAttachments = pgTable(
  "support_ticket_attachments",
  {
    /** Pravi ga servis, prije upisa fajla. */
    id: uuid("id").primaryKey(),
    ticketId: integer("ticket_id")
      .notNull()
      .references(() => supportTickets.id, { onDelete: "cascade" }),
    /** Naziv fajla kako ga je osoba poslala, sređen; služi samo za prikaz. */
    fileName: varchar("file_name", { length: SUPPORT_ATTACHMENT_NAME_MAX_LENGTH }).notNull(),
    /** Redoslijed kojim je osoba dodala slike, od 0; poruka se na njega može pozvati („na prvoj slici“). */
    position: integer("position").notNull(),
  },
  (table) => [
    // Čuva i granicu broja slika, a služi i kao indeks za čitanje slika jedne poruke.
    unique("support_ticket_attachments_ticket_position_unique").on(table.ticketId, table.position),
    check("support_ticket_attachments_position_check", isBetween(table.position, 0, SUPPORT_ATTACHMENT_MAX_COUNT - 1)),
    check("support_ticket_attachments_file_name_not_blank_check", isNotBlank(table.fileName)),
  ],
);
