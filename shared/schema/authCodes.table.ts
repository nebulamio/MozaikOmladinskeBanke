import { check, index, integer, pgTable, text, unique } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { AUTH_CODE_PURPOSE, type AuthCodePurpose } from "../constants/authCode.const";
import { isOneOf } from "./sqlConstraint";
import { createdAt, timestamptz } from "./timestamps";
import { users } from "./users.table";

/** Kod za potvrdu emaila i novu lozinku; u bazi samo HMAC koda. */
export const authCodes = pgTable(
  "auth_codes",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    purpose: text("purpose").$type<AuthCodePurpose>().notNull(),
    codeHash: text("code_hash").notNull(),
    expiresAt: timestamptz("expires_at").notNull(),
    failedAttempts: integer("failed_attempts").notNull().default(0),
    createdAt: createdAt(),
  },
  (table) => [
    // Jedan aktivan kod po osobi i namjeni; novi kod zamjenjuje stari (upsert). Pokriva i traženje po user_id.
    unique("auth_codes_user_id_purpose_unique").on(table.userId, table.purpose),
    check("auth_codes_purpose_check", isOneOf(table.purpose, Object.values(AUTH_CODE_PURPOSE))),
    check("auth_codes_failed_attempts_check", sql`${table.failedAttempts} >= 0`),
    // Čišćenje isteklih kodova.
    index("auth_codes_expires_at_idx").on(table.expiresAt),
  ],
);
