import { index, integer, pgTable, text } from "drizzle-orm/pg-core";
import { createdAt, timestamptz } from "./timestamps";
import { users } from "./users.table";

/** Sesija na serveru; u bazi samo SHA-256 heš tokena (docs/plan/02-korak-2-racun.md, dio 1). */
export const userSessions = pgTable(
  "user_sessions",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    createdAt: createdAt(),
    lastSeenAt: timestamptz("last_seen_at").notNull().defaultNow(),
    expiresAt: timestamptz("expires_at").notNull(),
  },
  (table) => [
    // Brojanje sesija osobe (najviše MAX_SESSIONS_PER_USER, briše se najstarija) i brisanje svih sesija pri suspenziji.
    index("user_sessions_user_id_created_at_idx").on(table.userId, table.createdAt),
    // Čišćenje: sesija je istekla po apsolutnom roku ili po neaktivnosti.
    index("user_sessions_expires_at_idx").on(table.expiresAt),
    index("user_sessions_last_seen_at_idx").on(table.lastSeenAt),
  ],
);
