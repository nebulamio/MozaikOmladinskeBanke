import { sql } from "drizzle-orm";
import { char, check, index, inet, integer, jsonb, pgTable, text, varchar } from "drizzle-orm/pg-core";
import { COUNTRY_CODE_LENGTH, COUNTRY_CODE_PATTERN } from "../constants/country.const";
import { USER_AGENT_MAX_LENGTH } from "../constants/request.const";
import { SECURITY_EVENT_TYPE, type SecurityEventMetadata, type SecurityEventType } from "../constants/securityEvent.const";
import { EMAIL_DOMAIN_MAX_LENGTH } from "../constants/user.const";
import { isOneOf, matchesPattern } from "./sqlConstraint";
import { actorColumn } from "./audit";
import { createdAt, timestamptz } from "./timestamps";
import { users } from "./users.table";

/** Sigurnosni događaji; neuspjela prijava može biti i za email koji ne postoji, pa je `user_id` neobavezan. */
export const securityEvents = pgTable(
  "security_events",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    type: text("type").$type<SecurityEventType>().notNull(),
    // SET NULL važi samo za fizičko brisanje osobe; događaj ostaje.
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    ip: inet("ip"),
    userAgent: varchar("user_agent", { length: USER_AGENT_MAX_LENGTH }),
    /** Zemlja i domen na koje se događaj odnosi; po njima se broji, pa su kolone. */
    countryCode: char("country_code", { length: COUNTRY_CODE_LENGTH }),
    domain: varchar("domain", { length: EMAIL_DOMAIN_MAX_LENGTH }),
    metadata: jsonb("metadata").$type<Omit<SecurityEventMetadata, "countryCode" | "domain">>(),
    /** Kada je i ko upozorenje označio kao pregledano; ostale vrste se ne pregledaju. */
    reviewedAt: timestamptz("reviewed_at"),
    reviewedBy: actorColumn("reviewed_by"),
    createdAt: createdAt(),
  },
  (table) => [
    check("security_events_type_check", isOneOf(table.type, Object.values(SECURITY_EVENT_TYPE))),
    check("security_events_reviewed_check", sql`(${table.reviewedAt} IS NULL) = (${table.reviewedBy} IS NULL)`),
    check("security_events_country_code_check", matchesPattern(table.countryCode, COUNTRY_CODE_PATTERN)),
    // Liste i brojevi po vrsti, najnovije prvo.
    index("security_events_type_created_at_idx").on(table.type, table.createdAt),
    // Čišćenje poslije SECURITY_EVENT_RETENTION_DAYS.
    index("security_events_created_at_idx").on(table.createdAt),
  ],
);
