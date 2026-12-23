import { sql } from "drizzle-orm";
import { check, date, integer, pgTable, primaryKey, text, uniqueIndex, varchar } from "drizzle-orm/pg-core";
import {
  BANK_ADDRESS_MAX_LENGTH,
  BANK_CODE_MAX_LENGTH,
  BANK_FOUNDED_YEAR_MAX,
  BANK_FOUNDED_YEAR_MIN,
  BANK_PLACE_MAX_LENGTH,
  BANK_STATUS,
  BANK_YEAR_DESCRIPTION_MAX_LENGTH,
  BANK_YEAR_MAX,
  BANK_YEAR_MIN,
  FUNDING_PACKAGE_MAX_LENGTH,
  MUNICIPALITY_PERSON_NAME_MAX_LENGTH,
  MUNICIPALITY_PHONE_MAX_LENGTH,
  MUNICIPALITY_TYPE,
  PROTOCOL_MAX_LENGTH,
  type BankStatus,
  type MunicipalityType,
} from "../constants/bank.const";
import { EMAIL_MAX_LENGTH } from "../constants/user.const";
import { auditColumns } from "./audit";
import { foldedText, isBetween, isNotBlank, isOneOf, isUppercase } from "./sqlConstraint";

/** Server po ovim imenima prepoznaje zauzet naziv i zauzet OB ID. */
export const BANKS_PLACE_UNIQUE = "banks_place_unique";
export const BANKS_CODE_UNIQUE = "banks_code_unique";

/** Omladinska banka; ono što se mijenja iz godine u godinu stoji u `bank_years`. */
export const banks = pgTable(
  "banks",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    /** Samo mjesto; „Omladinska banka“ dodaje prikaz. */
    place: varchar("place", { length: BANK_PLACE_MAX_LENGTH }).notNull(),
    municipalityType: text("municipality_type").$type<MunicipalityType>().notNull(),
    /** OB ID; neobavezan. */
    code: varchar("code", { length: BANK_CODE_MAX_LENGTH }),
    status: text("status").$type<BankStatus>().notNull().default(BANK_STATUS.IN_PREPARATION),
    foundedYear: integer("founded_year"),
    address: varchar("address", { length: BANK_ADDRESS_MAX_LENGTH }),
    /** Raste sa svakim čuvanjem; po njoj server odbija izmjenu nastalu na starim podacima. */
    version: integer("version").notNull().default(1),
    ...auditColumns(),
  },
  (table) => [
    // „Čapljina“ i „capljina“ su ista banka.
    uniqueIndex(BANKS_PLACE_UNIQUE).on(foldedText(table.place)),
    uniqueIndex(BANKS_CODE_UNIQUE).on(table.code),
    check("banks_place_not_blank_check", isNotBlank(table.place)),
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
