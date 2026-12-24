import { sql } from "drizzle-orm";
import { check, index, integer, pgTable, text } from "drizzle-orm/pg-core";
import { timestamptz } from "./timestamps";

/**
 * Brojač pokušaja u bazi (radi s više instanci i poslije restarta).
 * `key` = prefiks pravila iz RATE_LIMIT_RULE + subjekt (IP, email ili osoba).
 */
export const rateLimitHits = pgTable(
  "rate_limit_hits",
  {
    key: text("key").primaryKey(),
    hits: integer("hits").notNull(),
    resetAt: timestamptz("reset_at").notNull(),
  },
  (table) => [
    check("rate_limit_hits_hits_check", sql`${table.hits} > 0`),
    // Čišćenje brojača kojima je prozor prošao.
    index("rate_limit_hits_reset_at_idx").on(table.resetAt),
  ],
);
