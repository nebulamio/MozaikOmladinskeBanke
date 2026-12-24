import { check, integer, pgTable, uniqueIndex, varchar } from "drizzle-orm/pg-core";
import { ACCESS_NOTE_MAX_LENGTH } from "../constants/ipAccess.const";
import { EMAIL_DOMAIN_MAX_LENGTH } from "../constants/user.const";
import { isLowercase, isNotBlank } from "./sqlConstraint";
import { auditColumns, deletedByRequiresDeletedAt, isNotDeleted, softDeleteColumns } from "./audit";

export const BLOCKED_EMAIL_DOMAINS_DOMAIN_UNIQUE = "blocked_email_domains_domain_unique";

/** Domeni s kojih registracija nije dozvoljena; početna lista dolazi kroz seed. */
export const blockedEmailDomains = pgTable(
  "blocked_email_domains",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    domain: varchar("domain", { length: EMAIL_DOMAIN_MAX_LENGTH }).notNull(),
    /** Prazno: privremeni email servis, kao cijela početna lista. */
    reason: varchar("reason", { length: ACCESS_NOTE_MAX_LENGTH }),
    ...auditColumns(),
    ...softDeleteColumns(),
  },
  (table) => [
    // Provjera pri registraciji traži aktivan domen; isti indeks čuva jedinstvenost.
    uniqueIndex(BLOCKED_EMAIL_DOMAINS_DOMAIN_UNIQUE).on(table.domain).where(isNotDeleted(table.deletedAt)),
    check("blocked_email_domains_deleted_by_check", deletedByRequiresDeletedAt(table)),
    // Traži se po domenu iz emaila koji je već malim slovima.
    check("blocked_email_domains_domain_lowercase_check", isLowercase(table.domain)),
    check("blocked_email_domains_domain_not_blank_check", isNotBlank(table.domain)),
    check("blocked_email_domains_reason_not_blank_check", isNotBlank(table.reason)),
  ],
);
