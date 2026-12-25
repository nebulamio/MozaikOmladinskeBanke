import { sql } from "drizzle-orm";
import { boolean, check, date, integer, jsonb, pgTable, primaryKey, text, uniqueIndex, uuid, varchar } from "drizzle-orm/pg-core";
import { BANK_YEAR_MAX, BANK_YEAR_MIN, GRANT_TYPE, type GrantType } from "../constants/bank.const";
import {
  CALL_AGE_MAX,
  CALL_AGE_MIN,
  CALL_DESCRIPTION_MAX_LENGTH,
  CALL_REPORT_DEADLINE_DAYS_MAX,
  CALL_REPORT_DEADLINE_DAYS_MIN,
  CALL_STATUS,
  CALL_SUPPORT_URL_MAX_LENGTH,
  CALL_TEAM_MEMBERS_MAX,
  CALL_TEAM_MEMBERS_MIN,
  CALL_TITLE_MAX_LENGTH,
  type CallStatus,
} from "../constants/call.const";
import { SLUG_MAX_LENGTH, SLUG_PATTERN } from "../constants/slug.const";
import type { CallPageContent } from "../validation/callPage.schema";
import { actorColumn, auditColumns, deletedByRequiresDeletedAt, isNotDeleted, softDeleteColumns } from "./audit";
import { banks } from "./banks.table";
import { images } from "./images.table";
import { isBetween, isNotBlank, isOneOf, matchesPattern, textLiteral } from "./sqlConstraint";
import { createdAt, timestamptz } from "./timestamps";

/** Server po ovom imenu prepoznaje zauzetu adresu poziva. */
export const CALLS_SLUG_UNIQUE = "calls_slug_unique";

const isBlue = (grantType: Parameters<typeof isNotBlank>[0]) => sql`${grantType} = ${textLiteral(GRANT_TYPE.BLUE)}`;

/**
 * Poziv na prijavu za grant. Javno je vidljiv čim nastane; budžet se ne čuva, nego je zbir planova
 * njegovih banaka za godinu poziva. Poziva je malo, pa lista nema svoj indeks.
 */
export const calls = pgTable(
  "calls",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    title: varchar("title", { length: CALL_TITLE_MAX_LENGTH }).notNull(),
    /** Dio javne adrese: `/pozivi/<slug>`. */
    slug: varchar("slug", { length: SLUG_MAX_LENGTH }).notNull(),
    description: varchar("description", { length: CALL_DESCRIPTION_MAX_LENGTH }).notNull(),
    grantType: text("grant_type").$type<GrantType>().notNull(),
    /** Godina banaka čiji se budžet i plan grantova čitaju. */
    year: integer("year").notNull(),
    /** Ručno izabran status; važi samo dok se status ne računa iz datuma prijava. */
    status: text("status").$type<CallStatus>().notNull(),
    /** Status prati datume prijava kad su oba upisana („Automatsko zatvaranje poziva“). */
    isStatusAutomatic: boolean("is_status_automatic").notNull().default(true),
    applicationStartAt: timestamptz("application_start_at"),
    applicationEndAt: timestamptz("application_end_at"),
    /** Crowdfunding ima samo narandžasti poziv. */
    crowdfundingStartAt: timestamptz("crowdfunding_start_at"),
    crowdfundingEndAt: timestamptz("crowdfunding_end_at"),
    /** Pojedinačne banke smiju pokretati crowdfunding kampanje. */
    isBankCrowdfundingAllowed: boolean("is_bank_crowdfunding_allowed").notNull().default(false),
    /** Narandžasti: period aktivnosti projekta. Plavi: raspon datuma na priloženoj dokumentaciji. */
    activityStartDate: date("activity_start_date", { mode: "string" }),
    activityEndDate: date("activity_end_date", { mode: "string" }),
    /** Dana poslije kraja aktivnosti. */
    reportDeadlineDays: integer("report_deadline_days"),
    /** Tim ima samo narandžasti poziv. */
    minTeamMembers: integer("min_team_members"),
    maxTeamMembers: integer("max_team_members"),
    minAge: integer("min_age").notNull(),
    /** Prazno: nema gornje granice (plavi poziv). */
    maxAge: integer("max_age"),
    /** Stranica s uslovima i pomoći; forma prijave je otvara dugmetom. */
    supportUrl: varchar("support_url", { length: CALL_SUPPORT_URL_MAX_LENGTH }),
    imageId: uuid("image_id").references(() => images.id, { onDelete: "restrict" }),
    /** Dimenzije stoje uz sliku, da stranica rezerviše mjesto prije nego što se slika učita. */
    imageWidth: integer("image_width"),
    imageHeight: integer("image_height"),
    /** Raste sa svakim čuvanjem; po njoj server odbija izmjenu nastalu na starim podacima. */
    version: integer("version").notNull().default(1),
    ...auditColumns(),
    ...softDeleteColumns(),
  },
  (table) => [
    // Adresa obrisanog poziva je opet slobodna.
    uniqueIndex(CALLS_SLUG_UNIQUE).on(table.slug).where(isNotDeleted(table.deletedAt)),
    check("calls_title_not_blank_check", isNotBlank(table.title)),
    check("calls_description_not_blank_check", isNotBlank(table.description)),
    check("calls_slug_check", matchesPattern(table.slug, SLUG_PATTERN)),
    check("calls_grant_type_check", isOneOf(table.grantType, Object.values(GRANT_TYPE))),
    check("calls_year_check", isBetween(table.year, BANK_YEAR_MIN, BANK_YEAR_MAX)),
    check("calls_status_check", isOneOf(table.status, Object.values(CALL_STATUS))),
    check("calls_application_period_check", sql`${table.applicationStartAt} <= ${table.applicationEndAt}`),
    check("calls_crowdfunding_period_check", sql`${table.crowdfundingStartAt} <= ${table.crowdfundingEndAt}`),
    check("calls_activity_period_check", sql`${table.activityStartDate} <= ${table.activityEndDate}`),
    check(
      "calls_report_deadline_days_check",
      isBetween(table.reportDeadlineDays, CALL_REPORT_DEADLINE_DAYS_MIN, CALL_REPORT_DEADLINE_DAYS_MAX),
    ),
    check("calls_min_team_members_check", isBetween(table.minTeamMembers, CALL_TEAM_MEMBERS_MIN, CALL_TEAM_MEMBERS_MAX)),
    check("calls_max_team_members_check", isBetween(table.maxTeamMembers, CALL_TEAM_MEMBERS_MIN, CALL_TEAM_MEMBERS_MAX)),
    check("calls_team_limits_check", sql`${table.minTeamMembers} <= ${table.maxTeamMembers}`),
    check("calls_min_age_check", isBetween(table.minAge, CALL_AGE_MIN, CALL_AGE_MAX)),
    check("calls_max_age_check", isBetween(table.maxAge, CALL_AGE_MIN, CALL_AGE_MAX)),
    check("calls_age_limits_check", sql`${table.minAge} <= ${table.maxAge}`),
    // Isto pravilo kao `callSchema`: plavi nema tim, gornju granicu godina ni crowdfunding, a narandžasti ih mora imati.
    check(
      "calls_grant_type_fields_check",
      sql`CASE WHEN ${isBlue(table.grantType)}
        THEN num_nonnulls(${table.minTeamMembers}, ${table.maxTeamMembers}, ${table.maxAge}, ${table.crowdfundingStartAt}, ${table.crowdfundingEndAt}) = 0
          AND NOT ${table.isBankCrowdfundingAllowed}
        ELSE num_nonnulls(${table.minTeamMembers}, ${table.maxTeamMembers}, ${table.maxAge}) = 3
      END`,
    ),
    check(
      "calls_image_check",
      sql`num_nonnulls(${table.imageId}, ${table.imageWidth}, ${table.imageHeight}) IN (0, 3)
        AND ${table.imageWidth} > 0 AND ${table.imageHeight} > 0`,
    ),
    check("calls_version_check", sql`${table.version} >= 1`),
    check("calls_deleted_by_check", deletedByRequiresDeletedAt(table)),
  ],
);

/**
 * Banke za koje poziv važi; datumi su isti za sve banke i stoje na pozivu.
 * Red se briše kad se banka skine s poziva; ko je i kada mijenjao poziv ostaje na samom pozivu.
 */
export const callBanks = pgTable(
  "call_banks",
  {
    callId: integer("call_id")
      .notNull()
      .references(() => calls.id, { onDelete: "cascade" }),
    bankId: integer("bank_id")
      .notNull()
      .references(() => banks.id, { onDelete: "restrict" }),
    createdAt: createdAt(),
    createdBy: actorColumn("created_by"),
  },
  (table) => [primaryKey({ columns: [table.callId, table.bankId] })],
);

/** Sadržaj javne stranice poziva koji se uređuje na samoj stranici; dok reda nema, stranica ima samo podatke poziva. */
export const callPages = pgTable(
  "call_pages",
  {
    callId: integer("call_id")
      .primaryKey()
      .references(() => calls.id, { onDelete: "cascade" }),
    content: jsonb("content").$type<CallPageContent>().notNull(),
    /** Raste sa svakim čuvanjem; po njoj server odbija izmjenu nastalu na starom sadržaju. */
    version: integer("version").notNull().default(1),
    ...auditColumns(),
  },
  (table) => [check("call_pages_version_check", sql`${table.version} >= 1`)],
);
