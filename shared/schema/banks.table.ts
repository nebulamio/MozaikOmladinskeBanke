import { sql } from "drizzle-orm";
import { check, date, foreignKey, index, integer, numeric, pgTable, primaryKey, text, uniqueIndex, uuid, varchar } from "drizzle-orm/pg-core";
import {
  BANK_ADDRESS_MAX_LENGTH,
  BANK_AMOUNT_MAX,
  BANK_CODE_MAX_LENGTH,
  BANK_FOUNDED_YEAR_MAX,
  BANK_FOUNDED_YEAR_MIN,
  BANK_LOGO_KIND,
  BANK_PLACE_MAX_LENGTH,
  BANK_STATUS,
  BANK_YEAR_DESCRIPTION_MAX_LENGTH,
  BANK_YEAR_MAX,
  BANK_YEAR_MIN,
  BLUE_GRANT_DEFAULT_MAX_AMOUNT,
  BLUE_GRANT_DEFAULT_MIN_AMOUNT,
  BUDGET_CATEGORY,
  BUDGET_SOURCE,
  FUNDING_PACKAGE_MAX_LENGTH,
  GRANT_TYPE,
  MUNICIPALITY_PERSON_NAME_MAX_LENGTH,
  MUNICIPALITY_PHONE_MAX_LENGTH,
  MUNICIPALITY_TYPE,
  PROTOCOL_MAX_LENGTH,
  type BankLogoKind,
  type BankStatus,
  type BudgetCategory,
  type BudgetSource,
  type GrantType,
  type MunicipalityType,
} from "../constants/bank.const";
import { SLUG_MAX_LENGTH, SLUG_PATTERN } from "../constants/slug.const";
import { EMAIL_MAX_LENGTH } from "../constants/user.const";
import { ONE_BANK_TEAM_ROLES, TEAM_ROLE, type TeamRole } from "../constants/teamRole.const";
import { actorColumn, auditColumns } from "./audit";
import { images } from "./images.table";
import { foldedText, isBetween, isNotBlank, isOneOf, isUppercase, matchesPattern, textLiteral } from "./sqlConstraint";
import { createdAt } from "./timestamps";
import { users } from "./users.table";

/** Server po ovim imenima prepoznaje zauzet naziv, zauzet OB ID i zauzetu javnu adresu. */
export const BANKS_PLACE_UNIQUE = "banks_place_unique";
export const BANKS_CODE_UNIQUE = "banks_code_unique";
export const BANKS_SLUG_UNIQUE = "banks_slug_unique";

/** Omladinska banka; ono što se mijenja iz godine u godinu stoji u `bank_years`. */
export const banks = pgTable(
  "banks",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    /** Samo mjesto; „Omladinska banka“ dodaje prikaz. */
    place: varchar("place", { length: BANK_PLACE_MAX_LENGTH }).notNull(),
    /** Dio javne adrese: `/omladinske-banke/<slug>`. Promjena mjesta ga ne mijenja, da link ostane isti. */
    slug: varchar("slug", { length: SLUG_MAX_LENGTH }).notNull(),
    municipalityType: text("municipality_type").$type<MunicipalityType>().notNull(),
    /** OB ID; neobavezan. */
    code: varchar("code", { length: BANK_CODE_MAX_LENGTH }),
    status: text("status").$type<BankStatus>().notNull().default(BANK_STATUS.IN_PREPARATION),
    foundedYear: integer("founded_year"),
    address: varchar("address", { length: BANK_ADDRESS_MAX_LENGTH }),
    /** Raste sa svakim čuvanjem; po njoj server odbija izmjenu nastalu na starim podacima. */
    version: integer("version").notNull().default(1),
    /** ID banke u starom sistemu; prazno za banke napravljene ovdje. Po njemu ponovni uvoz prepozna banku. */
    legacyId: integer("legacy_id"),
    ...auditColumns(),
  },
  (table) => [
    // „Čapljina“ i „capljina“ su ista banka.
    uniqueIndex(BANKS_PLACE_UNIQUE).on(foldedText(table.place)),
    uniqueIndex(BANKS_CODE_UNIQUE).on(table.code),
    uniqueIndex(BANKS_SLUG_UNIQUE).on(table.slug),
    uniqueIndex("banks_legacy_id_unique").on(table.legacyId),
    check("banks_place_not_blank_check", isNotBlank(table.place)),
    check("banks_slug_check", matchesPattern(table.slug, SLUG_PATTERN)),
    check("banks_code_not_blank_check", isNotBlank(table.code)),
    // Jedinstvenost važi samo ako je OB ID uvijek velikim slovima.
    check("banks_code_uppercase_check", isUppercase(table.code)),
    check("banks_municipality_type_check", isOneOf(table.municipalityType, Object.values(MUNICIPALITY_TYPE))),
    check("banks_status_check", isOneOf(table.status, Object.values(BANK_STATUS))),
    check("banks_founded_year_check", isBetween(table.foundedYear, BANK_FOUNDED_YEAR_MIN, BANK_FOUNDED_YEAR_MAX)),
    check("banks_version_check", sql`${table.version} >= 1`),
  ],
);

/** Podaci banke za jednu godinu; dodjele, grantovi i budžet se vežu za ovaj red. */
export const bankYears = pgTable(
  "bank_years",
  {
    bankId: integer("bank_id")
      .notNull()
      .references(() => banks.id, { onDelete: "restrict" }),
    year: integer("year").notNull(),
    fundingPackage: varchar("funding_package", { length: FUNDING_PACKAGE_MAX_LENGTH }),
    description: varchar("description", { length: BANK_YEAR_DESCRIPTION_MAX_LENGTH }),
    oogProtocol: varchar("oog_protocol", { length: PROTOCOL_MAX_LENGTH }),
    oogProtocolDate: date("oog_protocol_date", { mode: "string" }),
    fmProtocol: varchar("fm_protocol", { length: PROTOCOL_MAX_LENGTH }),
    fmProtocolDate: date("fm_protocol_date", { mode: "string" }),
    /** Načelnik ili gradonačelnica; naziv funkcije zavisi od `banks.municipality_type`. */
    mayorName: varchar("mayor_name", { length: MUNICIPALITY_PERSON_NAME_MAX_LENGTH }),
    mayorPhone: varchar("mayor_phone", { length: MUNICIPALITY_PHONE_MAX_LENGTH }),
    mayorEmail: varchar("mayor_email", { length: EMAIL_MAX_LENGTH }),
    /** Predstavnik ili predstavnica općine. */
    representativeName: varchar("representative_name", { length: MUNICIPALITY_PERSON_NAME_MAX_LENGTH }),
    version: integer("version").notNull().default(1),
    ...auditColumns(),
  },
  (table) => [
    primaryKey({ columns: [table.bankId, table.year] }),
    check("bank_years_year_check", isBetween(table.year, BANK_YEAR_MIN, BANK_YEAR_MAX)),
    check("bank_years_version_check", sql`${table.version} >= 1`),
  ],
);

const money = (name: string) => numeric(name, { precision: 14, scale: 2, mode: "number" });

/** Plan grantova banke za godinu, jedan red po vrsti granta. */
export const bankYearGrants = pgTable(
  "bank_year_grants",
  {
    bankId: integer("bank_id").notNull(),
    year: integer("year").notNull(),
    grantType: text("grant_type").$type<GrantType>().notNull(),
    plannedCount: integer("planned_count"),
    /** Prazno: narandžasti nema granicu, a za plavi važe iznosi iz `bank.const.ts`. */
    minAmount: money("min_amount"),
    maxAmount: money("max_amount"),
    ...auditColumns(),
  },
  (table) => [
    primaryKey({ columns: [table.bankId, table.year, table.grantType] }),
    foreignKey({ columns: [table.bankId, table.year], foreignColumns: [bankYears.bankId, bankYears.year] }).onDelete(
      "cascade",
    ),
    check("bank_year_grants_type_check", isOneOf(table.grantType, Object.values(GRANT_TYPE))),
    check("bank_year_grants_planned_count_check", sql`${table.plannedCount} >= 0`),
    check("bank_year_grants_min_amount_check", isBetween(table.minAmount, 0, BANK_AMOUNT_MAX)),
    check("bank_year_grants_max_amount_check", isBetween(table.maxAmount, 0, BANK_AMOUNT_MAX)),
    // Isto pravilo kao `blueGrantLimits`: prazan ili nulti iznos plavog granta znači zadani.
    check(
      "bank_year_grants_blue_limits_check",
      sql`${table.grantType} <> ${textLiteral(GRANT_TYPE.BLUE)}
        or coalesce(nullif(${table.minAmount}, 0), ${sql.raw(String(BLUE_GRANT_DEFAULT_MIN_AMOUNT))})
        <= coalesce(nullif(${table.maxAmount}, 0), ${sql.raw(String(BLUE_GRANT_DEFAULT_MAX_AMOUNT))})`,
    ),
  ],
);

/** Plan budžeta banke za godinu, jedan red po izvoru i namjeni; neunesen iznos je prazan. */
export const bankYearBudgets = pgTable(
  "bank_year_budgets",
  {
    bankId: integer("bank_id").notNull(),
    year: integer("year").notNull(),
    category: text("category").$type<BudgetCategory>().notNull(),
    source: text("source").$type<BudgetSource>().notNull(),
    amount: money("amount"),
    ...auditColumns(),
  },
  (table) => [
    primaryKey({ columns: [table.bankId, table.year, table.category, table.source] }),
    foreignKey({ columns: [table.bankId, table.year], foreignColumns: [bankYears.bankId, bankYears.year] }).onDelete(
      "cascade",
    ),
    check("bank_year_budgets_category_check", isOneOf(table.category, Object.values(BUDGET_CATEGORY))),
    check("bank_year_budgets_source_check", isOneOf(table.source, Object.values(BUDGET_SOURCE))),
    check("bank_year_budgets_amount_check", isBetween(table.amount, 0, BANK_AMOUNT_MAX)),
  ],
);

/**
 * Logotipi banke za godinu, jedan red po vrsti; bez reda nema ni logotipa. Uklonjen logo briše red,
 * a ko je i kada mijenjao godinu ostaje na `bank_years`.
 */
export const bankYearLogos = pgTable(
  "bank_year_logos",
  {
    bankId: integer("bank_id").notNull(),
    year: integer("year").notNull(),
    kind: text("kind").$type<BankLogoKind>().notNull(),
    imageId: uuid("image_id")
      .notNull()
      .references(() => images.id, { onDelete: "restrict" }),
    /** Dimenzije stoje uz sliku, za oznake stranice na društvenim mrežama. */
    imageWidth: integer("image_width").notNull(),
    imageHeight: integer("image_height").notNull(),
    ...auditColumns(),
  },
  (table) => [
    primaryKey({ columns: [table.bankId, table.year, table.kind] }),
    foreignKey({ columns: [table.bankId, table.year], foreignColumns: [bankYears.bankId, bankYears.year] }).onDelete(
      "cascade",
    ),
    check("bank_year_logos_kind_check", isOneOf(table.kind, Object.values(BANK_LOGO_KIND))),
    check("bank_year_logos_image_size_check", sql`${table.imageWidth} > 0 AND ${table.imageHeight} > 0`),
  ],
);

/**
 * Tim banke u jednoj godini. Uloga osobi daje svoj paket, i to samo za tu banku i godinu.
 * Red se briše, a ko je koga i kada dodao ili uklonio ostaje u `access_audit`.
 */
export const bankTeam = pgTable(
  "bank_team",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    bankId: integer("bank_id").notNull(),
    year: integer("year").notNull(),
    teamRole: text("team_role").$type<TeamRole>().notNull(),
    createdAt: createdAt(),
    createdBy: actorColumn("created_by"),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.bankId, table.year] }),
    foreignKey({ columns: [table.bankId, table.year], foreignColumns: [bankYears.bankId, bankYears.year] }).onDelete(
      "restrict",
    ),
    uniqueIndex("bank_team_one_bank_unique")
      .on(table.userId, table.year)
      .where(isOneOf(table.teamRole, ONE_BANK_TEAM_ROLES)),
    // Tim jedne banke i filter liste po banci.
    index("bank_team_bank_id_year_idx").on(table.bankId, table.year),
    check("bank_team_role_check", isOneOf(table.teamRole, Object.values(TEAM_ROLE))),
  ],
);

/**
 * Banke koje je osobi za jednu godinu dodijelio system admin. Red sam ne daje nijedno pravo:
 * određuje na kojim bankama će važiti akcije koje osoba ima, kad dođe prva akcija s opsegom banke.
 * Red se briše, a ko je šta i kada mijenjao ostaje u `access_audit`.
 */
export const userBanks = pgTable(
  "user_banks",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    bankId: integer("bank_id").notNull(),
    year: integer("year").notNull(),
    createdAt: createdAt(),
    createdBy: actorColumn("created_by"),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.bankId, table.year] }),
    foreignKey({ columns: [table.bankId, table.year], foreignColumns: [bankYears.bankId, bankYears.year] }).onDelete(
      "restrict",
    ),
    // Filter liste po banci.
    index("user_banks_bank_id_year_idx").on(table.bankId, table.year),
  ],
);
