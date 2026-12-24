import { sql } from "drizzle-orm";
import { check, cidr, integer, pgTable, text, uniqueIndex, varchar } from "drizzle-orm/pg-core";
import { ACCESS_NOTE_MAX_LENGTH, IP_BLOCK_SOURCE, type IpBlockSource } from "../constants/ipAccess.const";
import { auditColumns, deletedByRequiresDeletedAt, isNotDeleted, softDeleteColumns } from "./audit";
import { isNotBlank, isOneOf, textLiteral } from "./sqlConstraint";
import { timestamptz } from "./timestamps";

export const IP_BLOCKS_RANGE_UNIQUE = "ip_blocks_range_unique";
export const IP_EXCEPTIONS_RANGE_UNIQUE = "ip_exceptions_range_unique";

/** Adrese i opsezi s kojih se zahtjevi odbijaju. Istekla blokada ostaje dok se isti opseg ponovo ne blokira. */
export const ipBlocks = pgTable(
  "ip_blocks",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    range: cidr("range").notNull(),
    /** Prazno kod automatske blokade: razlog je uvijek isti, pa ga ispisuje ekran. */
    reason: varchar("reason", { length: ACCESS_NOTE_MAX_LENGTH }),
    source: text("source").$type<IpBlockSource>().notNull(),
    /** Prazno: ne ističe. */
    expiresAt: timestamptz("expires_at"),
    /** Odbijeni zahtjevi; s iste adrese se broji najviše jedan u minuti. */
    hitCount: integer("hit_count").notNull().default(0),
    ...auditColumns(),
    ...softDeleteColumns(),
  },
  (table) => [
    uniqueIndex(IP_BLOCKS_RANGE_UNIQUE).on(table.range).where(isNotDeleted(table.deletedAt)),
    check("ip_blocks_source_check", isOneOf(table.source, Object.values(IP_BLOCK_SOURCE))),
    check("ip_blocks_reason_not_blank_check", isNotBlank(table.reason)),
    check(
      "ip_blocks_manual_reason_check",
      sql`${table.source} = ${textLiteral(IP_BLOCK_SOURCE.AUTO)} OR ${table.reason} IS NOT NULL`,
    ),
    check("ip_blocks_hit_count_check", sql`${table.hitCount} >= 0`),
    check("ip_blocks_deleted_by_check", deletedByRequiresDeletedAt(table)),
  ],
);

/** Adrese i opsezi koji prolaze sve blokade, i po adresi i po zemlji. */
export const ipExceptions = pgTable(
  "ip_exceptions",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    range: cidr("range").notNull(),
    description: varchar("description", { length: ACCESS_NOTE_MAX_LENGTH }).notNull(),
    ...auditColumns(),
    ...softDeleteColumns(),
  },
  (table) => [
    uniqueIndex(IP_EXCEPTIONS_RANGE_UNIQUE).on(table.range).where(isNotDeleted(table.deletedAt)),
    check("ip_exceptions_description_not_blank_check", isNotBlank(table.description)),
    check("ip_exceptions_deleted_by_check", deletedByRequiresDeletedAt(table)),
  ],
);
