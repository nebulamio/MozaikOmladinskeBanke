import { sql } from "drizzle-orm";
import { boolean, check, date, index, integer, pgTable, text, uniqueIndex, varchar } from "drizzle-orm/pg-core";
import {
  BIRTH_YEAR_MIN,
  CITY_MAX_LENGTH,
  EMAIL_MAX_LENGTH,
  GENDER,
  PHONE_PATTERN,
  SOCIAL_CATEGORY,
  USER_NAME_MAX_LENGTH,
  USER_STATUS,
  type Gender,
  type SocialCategory,
  type UserStatus,
} from "../constants/user.const";
import { allOneOf, isLowercase, isNotBlank, isOneOf, matchesPattern, textLiteral } from "./sqlConstraint";
import { auditColumns, deletedByRequiresDeletedAt, isNotDeleted, softDeleteColumns } from "./audit";
import { timestamptz } from "./timestamps";

/** Server po ovom imenu prepoznaje zauzet email. */
export const USERS_EMAIL_UNIQUE = "users_email_unique";

/**
 * Ključevi su `integer generated always as identity` (konvencija iz skilla mob-baza):
 * mali, brzi za spajanje i indekse, a baza ih jedina dodjeljuje.
 */
export const users = pgTable(
  "users",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    email: varchar("email", { length: EMAIL_MAX_LENGTH }).notNull(),
    firstName: varchar("first_name", { length: USER_NAME_MAX_LENGTH }).notNull(),
    lastName: varchar("last_name", { length: USER_NAME_MAX_LENGTH }).notNull(),
    passwordHash: text("password_hash").notNull(),
    status: text("status").$type<UserStatus>().notNull().default(USER_STATUS.ACTIVE),
    emailVerifiedAt: timestamptz("email_verified_at"),
    /** Prazno: račun je napravio system admin, pa osoba uslove nije sama prihvatila. */
    termsAcceptedAt: timestamptz("terms_accepted_at"),
    privacyAcceptedAt: timestamptz("privacy_accepted_at"),
    lastLoginAt: timestamptz("last_login_at"),
    /** Upisuje je samo seed. Ta osoba ima ekrane system admina; paketi i pojedinačne akcije na nju ne utiču. */
    isSystemAdmin: boolean("is_system_admin").notNull().default(false),
    /** Obavijesti koje osoba prima; emailovi o računu (kodovi, link za lozinku) stižu uvijek. */
    notifInApp: boolean("notif_in_app").notNull().default(true),
    notifEmail: boolean("notif_email").notNull().default(true),
    ...auditColumns(),
    ...softDeleteColumns(),
  },
  (table) => [
    // Email je jedinstven među neobrisanim računima; obrisan račun ne blokira novu registraciju.
    uniqueIndex(USERS_EMAIL_UNIQUE).on(table.email).where(isNotDeleted(table.deletedAt)),
    // Lista korisnika: najnoviji prvo i filter po datumu registracije.
    index("users_created_at_id_idx").on(table.createdAt, table.id).where(isNotDeleted(table.deletedAt)),
    // Liste osoba (pristup, banke, tim) idu po prezimenu i imenu.
    index("users_last_name_first_name_id_idx")
      .on(table.lastName, table.firstName, table.id)
      .where(isNotDeleted(table.deletedAt)),
    // System admin je samo jedan i uvijek se može prijaviti.
    uniqueIndex("users_system_admin_unique").on(table.isSystemAdmin).where(sql`${table.isSystemAdmin}`),
    check(
      "users_system_admin_active_check",
      sql`NOT ${table.isSystemAdmin} OR (${table.status} = ${textLiteral(USER_STATUS.ACTIVE)} AND ${table.emailVerifiedAt} IS NOT NULL AND ${table.deletedAt} IS NULL)`,
    ),
    // Jedinstvenost važi samo ako je email uvijek malim slovima.
    check("users_email_lowercase_check", isLowercase(table.email)),
    check("users_deleted_by_check", deletedByRequiresDeletedAt(table)),
    check("users_first_name_not_blank_check", isNotBlank(table.firstName)),
    check("users_last_name_not_blank_check", isNotBlank(table.lastName)),
    check("users_status_check", isOneOf(table.status, Object.values(USER_STATUS))),
    // Uslovi i privatnost se prihvataju zajedno: ili oba datuma, ili nijedan (račun koji je napravio system admin).
    check(
      "users_consents_together_check",
      sql`(${table.termsAcceptedAt} IS NULL) = (${table.privacyAcceptedAt} IS NULL)`,
    ),
  ],
);

/** Podaci iz registracije; jedan red po osobi, ne živi bez nje. */
export const userProfiles = pgTable(
  "user_profiles",
  {
    userId: integer("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    phone: text("phone").notNull(),
    city: varchar("city", { length: CITY_MAX_LENGTH }).notNull(),
    birthDate: date("birth_date", { mode: "string" }).notNull(),
    gender: text("gender").$type<Gender>().notNull(),
    socialCategories: text("social_categories").array().$type<SocialCategory[]>().notNull(),
    // Profil se ne briše odvojeno od osobe, pa nema kolona za brisanje.
    ...auditColumns(),
  },
  (table) => [
    check("user_profiles_phone_format_check", matchesPattern(table.phone, PHONE_PATTERN)),
    check("user_profiles_city_not_blank_check", isNotBlank(table.city)),
    check(
      "user_profiles_birth_date_min_check",
      sql`${table.birthDate} >= make_date(${sql.raw(String(BIRTH_YEAR_MIN))}, 1, 1)`,
    ),
    check("user_profiles_gender_check", isOneOf(table.gender, Object.values(GENDER))),
    check("user_profiles_social_categories_required_check", sql`cardinality(${table.socialCategories}) > 0`),
    check(
      "user_profiles_social_categories_values_check",
      allOneOf(table.socialCategories, Object.values(SOCIAL_CATEGORY)),
    ),
    check(
      "user_profiles_social_categories_none_alone_check",
      sql`NOT (${textLiteral(SOCIAL_CATEGORY.NONE)} = ANY (${table.socialCategories})) OR cardinality(${table.socialCategories}) = 1`,
    ),
  ],
);
