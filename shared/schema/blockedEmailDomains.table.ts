import { check, integer, pgTable, uniqueIndex, varchar } from "drizzle-orm/pg-core";
import { EMAIL_DOMAIN_MAX_LENGTH } from "../constants/user.const";
import { isLowercase, isNotBlank } from "./sqlConstraint";
import { auditColumns, deletedByRequiresDeletedAt, isNotDeleted, softDeleteColumns } from "./audit";

/** Domeni s kojih registracija nije dozvoljena; početna lista dolazi kroz seed. */
export const blockedEmailDomains = pgTable(
  "blocked_email_domains",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    domain: varchar("domain", { length: EMAIL_DOMAIN_MAX_LENGTH }).notNull(),
    ...auditColumns(),
    ...softDeleteColumns(),
  },
  (table) => [
    // Provjera pri registraciji traži aktivan domen; isti indeks čuva jedinstvenost.
    uniqueIndex("blocked_email_domains_domain_unique").on(table.domain).where(isNotDeleted(table.deletedAt)),
    check("blocked_email_domains_deleted_by_check", deletedByRequiresDeletedAt(table)),
    // Traži se po domenu iz emaila koji je već malim slovima.
    check("blocked_email_domains_domain_lowercase_check", isLowercase(table.domain)),
    check("blocked_email_domains_domain_not_blank_check", isNotBlank(table.domain)),
  ],
);
