import { sql, type AnyColumn, type SQL } from "drizzle-orm";
import { check, index, integer, pgTable, text, unique, uuid, varchar } from "drizzle-orm/pg-core";
import {
  SUPPORT_ATTACHMENT_MAX_COUNT,
  SUPPORT_ATTACHMENT_NAME_MAX_LENGTH,
  SUPPORT_MESSAGE_MAX_LENGTH,
  SUPPORT_NOTES_MAX_LENGTH,
  SUPPORT_SUBJECT_MAX_LENGTH,
  SUPPORT_TICKET_CATEGORY,
  SUPPORT_TICKET_EVENT,
  SUPPORT_TICKET_PRIORITY,
  SUPPORT_TICKET_STATUS,
  type SupportTicketCategory,
  type SupportTicketEventType,
  type SupportTicketPriority,
  type SupportTicketStatus,
} from "../constants/support.const";
import { EMAIL_MAX_LENGTH } from "../constants/user.const";
import { actorColumn } from "./audit";
import { isBetween, isLowercase, isNotBlank, isOneOf, textLiteral } from "./sqlConstraint";
import { createdAt } from "./timestamps";
import { users } from "./users.table";

/**
 * Poruke iz obrasca „Kontaktiraj nas“. Ono što je osoba poslala se ne mijenja; mijenja se samo rad na poruci
 * (status, prioritet, dodjela, napomene), a ko je i kada šta promijenio stoji u `support_ticket_events`.
 */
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
    status: text("status").$type<SupportTicketStatus>().notNull().default(SUPPORT_TICKET_STATUS.OPEN),
    priority: text("priority").$type<SupportTicketPriority>().notNull().default(SUPPORT_TICKET_PRIORITY.NORMAL),
    /** Osoba koja radi na poruci. Osobe se ne brišu fizički, pa je RESTRICT siguran. */
    assignedTo: integer("assigned_to").references(() => users.id, { onDelete: "restrict" }),
    /** Vide ih samo osobe s ekrana Podrška; ne šalju se pošiljaocu. Prazno se čuva kao NULL. */
    internalNotes: varchar("internal_notes", { length: SUPPORT_NOTES_MAX_LENGTH }),
    /** Raste sa svakom izmjenom napomena; izmjena nad starim tekstom se odbija. */
    notesVersion: integer("notes_version").notNull().default(1),
    createdAt: createdAt(),
  },
  (table) => [
    // Zadani prikaz liste: otvorene poruke, najnovije prvo.
    index("support_tickets_status_created_at_idx").on(table.status, table.createdAt),
    // Filter „Dodijeljeno“ i brojevi „meni“ i „nedodijeljeni“.
    index("support_tickets_assigned_to_idx").on(table.assignedTo),
    check("support_tickets_status_check", isOneOf(table.status, Object.values(SUPPORT_TICKET_STATUS))),
    check("support_tickets_priority_check", isOneOf(table.priority, Object.values(SUPPORT_TICKET_PRIORITY))),
    check("support_tickets_internal_notes_not_blank_check", isNotBlank(table.internalNotes)),
    check("support_tickets_notes_version_check", sql`${table.notesVersion} >= 1`),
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

/** Stara i nova vrijednost su obje iz iste konstante i različite; `num_nonnulls` odbija i prazno. */
function isChangeWithin(oldValue: AnyColumn, newValue: AnyColumn, values: readonly string[]): SQL {
  return sql`(num_nonnulls(${oldValue}, ${newValue}) = 2 AND ${isOneOf(oldValue, values)} AND ${isOneOf(newValue, values)} AND ${oldValue} <> ${newValue})`;
}

/** Historija rada na poruci; samo upis. Iz nje se čita i ko je i kada poruku riješio ili dodijelio. */
export const supportTicketEvents = pgTable(
  "support_ticket_events",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    ticketId: integer("ticket_id")
      .notNull()
      .references(() => supportTickets.id, { onDelete: "cascade" }),
    type: text("type").$type<SupportTicketEventType>().notNull(),
    /** Status ili prioritet prije i poslije; prazno za ostale vrste. */
    oldValue: text("old_value").$type<SupportTicketStatus | SupportTicketPriority>(),
    newValue: text("new_value").$type<SupportTicketStatus | SupportTicketPriority>(),
    /** Samo za dodjelu; prazno znači da poruka nije bila ili više nije dodijeljena. */
    oldAssigneeId: integer("old_assignee_id").references(() => users.id, { onDelete: "restrict" }),
    newAssigneeId: integer("new_assignee_id").references(() => users.id, { onDelete: "restrict" }),
    actorId: actorColumn("actor_id").notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    // Historija jedne poruke, redom kojim je upisana; `id` raste i unutar iste transakcije.
    index("support_ticket_events_ticket_id_idx").on(table.ticketId, table.id),
    check("support_ticket_events_type_check", isOneOf(table.type, Object.values(SUPPORT_TICKET_EVENT))),
    check(
      "support_ticket_events_values_check",
      sql`CASE ${table.type}
        WHEN ${textLiteral(SUPPORT_TICKET_EVENT.STATUS)}
          THEN ${isChangeWithin(table.oldValue, table.newValue, Object.values(SUPPORT_TICKET_STATUS))}
        WHEN ${textLiteral(SUPPORT_TICKET_EVENT.PRIORITY)}
          THEN ${isChangeWithin(table.oldValue, table.newValue, Object.values(SUPPORT_TICKET_PRIORITY))}
        ELSE num_nonnulls(${table.oldValue}, ${table.newValue}) = 0 END`,
    ),
    check(
      "support_ticket_events_assignees_check",
      sql`CASE WHEN ${table.type} = ${textLiteral(SUPPORT_TICKET_EVENT.ASSIGNMENT)}
        THEN ${table.oldAssigneeId} IS DISTINCT FROM ${table.newAssigneeId}
        ELSE num_nonnulls(${table.oldAssigneeId}, ${table.newAssigneeId}) = 0 END`,
    ),
  ],
);
