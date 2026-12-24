import { char, check, integer, pgTable, uniqueIndex } from "drizzle-orm/pg-core";
import { COUNTRY_CODE_LENGTH, COUNTRY_CODE_PATTERN } from "../constants/country.const";
import { actorColumn, deletedByRequiresDeletedAt, isNotDeleted, softDeleteColumns } from "./audit";
import { matchesPattern } from "./sqlConstraint";
import { createdAt } from "./timestamps";

export const ALLOWED_COUNTRIES_CODE_UNIQUE = "allowed_countries_code_unique";

/** Zemlje iz kojih je pristup dozvoljen. Red se ne mijenja, samo dodaje i briše. Prazan `created_by` = početna lista. */
export const allowedCountries = pgTable(
  "allowed_countries",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    code: char("code", { length: COUNTRY_CODE_LENGTH }).notNull(),
    createdAt: createdAt(),
    createdBy: actorColumn("created_by"),
    ...softDeleteColumns(),
  },
  (table) => [
    uniqueIndex(ALLOWED_COUNTRIES_CODE_UNIQUE).on(table.code).where(isNotDeleted(table.deletedAt)),
    check("allowed_countries_code_check", matchesPattern(table.code, COUNTRY_CODE_PATTERN)),
    check("allowed_countries_deleted_by_check", deletedByRequiresDeletedAt(table)),
  ],
);
