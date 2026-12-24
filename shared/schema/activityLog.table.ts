import { check, index, inet, integer, pgTable, text, varchar } from "drizzle-orm/pg-core";
import { USER_AGENT_MAX_LENGTH } from "../constants/request.const";
import { ACTIVITY_ACTION, type ActivityAction } from "../constants/activityLog.const";
import { isOneOf } from "./sqlConstraint";
import { createdAt } from "./timestamps";
import { users } from "./users.table";

/** Aktivnost osobe (registracija, prijava, odjava); čuva se ACTIVITY_LOG_RETENTION_DAYS dana. */
export const activityLog = pgTable(
  "activity_log",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    // CASCADE važi samo za fizičko brisanje osobe (inače se osoba briše postavljanjem deleted_at).
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    action: text("action").$type<ActivityAction>().notNull(),
    ip: inet("ip"),
    userAgent: varchar("user_agent", { length: USER_AGENT_MAX_LENGTH }),
    createdAt: createdAt(),
  },
  (table) => [
    check("activity_log_action_check", isOneOf(table.action, Object.values(ACTIVITY_ACTION))),
    // Brisanje zapisa starijih od roka čuvanja.
    index("activity_log_created_at_idx").on(table.createdAt),
  ],
);
