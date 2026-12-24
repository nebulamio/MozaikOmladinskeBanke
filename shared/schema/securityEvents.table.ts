import { check, index, inet, integer, jsonb, pgTable, text, varchar } from "drizzle-orm/pg-core";
import { USER_AGENT_MAX_LENGTH } from "../constants/request.const";
import { SECURITY_EVENT_TYPE, type SecurityEventType } from "../constants/securityEvent.const";
import { isOneOf } from "./sqlConstraint";
import { createdAt } from "./timestamps";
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
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: createdAt(),
  },
  (table) => [
    check("security_events_type_check", isOneOf(table.type, Object.values(SECURITY_EVENT_TYPE))),
    // Čišćenje poslije SECURITY_EVENT_RETENTION_DAYS.
    index("security_events_created_at_idx").on(table.createdAt),
  ],
);
