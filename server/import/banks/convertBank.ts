import type { z } from "zod";
import { bankSlugFromPlace } from "@shared/banks/bankSlug";
import {
  BANK_FOUNDED_YEAR_MAX,
  BANK_FOUNDED_YEAR_MIN,
  BANK_STATUS,
  BANK_YEAR_MAX,
  BANK_YEAR_MIN,
  MUNICIPALITY_TYPE,
  type BankStatus,
  type MunicipalityType,
} from "@shared/constants/bank.const";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { bankSchema, type BankInput } from "@shared/validation/bank.schema";
import {
  bankYearBudgetSchema,
  bankYearDetailsSchema,
  type BankYearBudget,
  type BankYearDetails,
} from "@shared/validation/bankYear.schema";
import { slugSchema } from "@shared/validation/slug.schema";
import { hasImage, htmlToText } from "./htmlToText";
import type { OldBank, OldBankYear } from "./oldBanks.schema";

/** Vrijednost koja prolazi, ili razlozi zbog kojih red ne može u novu bazu. `notes` su napomene uz uvezen red. */
export type Converted<T> = { value: T; notes: string[] } | { problems: string[] };

const NAME_PREFIX = /^omladinska\s+banka(?:\s+|$)/i;
/** Npr. „Tuzla (neaktivna)“ ili „Tuzla - stara“. */
const SUSPICIOUS_PLACE = /[()\d]| [-–] /;

const TYPE_BY_PREFIX: ReadonlyMap<string, MunicipalityType> = new Map([
  ["grad", MUNICIPALITY_TYPE.CITY],
  ["opština", MUNICIPALITY_TYPE.OPSTINA],
  ["općina", MUNICIPALITY_TYPE.OPCINA],
]);

/** Svi zapisi koje stari sistem čita kao isti status; prazno je i tamo „u pripremi“. */
const STATUS_BY_OLD_VALUE: ReadonlyMap<string, BankStatus> = new Map([
  ["aktivna", BANK_STATUS.ACTIVE],
  ["active", BANK_STATUS.ACTIVE],
  ["neaktivna", BANK_STATUS.INACTIVE],
  ["u pripremi", BANK_STATUS.IN_PREPARATION],
  ["u_pripremi", BANK_STATUS.IN_PREPARATION],
  ["", BANK_STATUS.IN_PREPARATION],
]);

const REASONS: Partial<Record<string, string>> = {
  [ErrorKey.VALIDATION.TEXT_TOO_LONG]: "predugačak tekst",
  [ErrorKey.VALIDATION.AMOUNT_INVALID]: "neispravan iznos",
  [ErrorKey.VALIDATION.COUNT_INVALID]: "neispravan broj",
  [ErrorKey.VALIDATION.DATE_INVALID]: "neispravan datum",
  [ErrorKey.VALIDATION.BLUE_GRANT_LIMITS_INVALID]: "najmanji iznos plavog granta je veći od najvećeg",
  [ErrorKey.VALIDATION.BANK_PLACE_REQUIRED]: "naziv nema mjesto",
};

/** Bez same vrijednosti: polja godine sadrže lične podatke. */
const describeIssues = ({ issues }: z.ZodError): string[] =>
  issues.map(({ path, message }) => `${path.join(".")}: ${REASONS[message] ?? message}`);

const normalized = (value: string | null) => (value ?? "").trim().normalize("NFC").toLowerCase();

export function convertBank(old: OldBank): Converted<BankInput> {
  const municipalityType = TYPE_BY_PREFIX.get(normalized(old.prefix));
  const status = STATUS_BY_OLD_VALUE.get(normalized(old.status));
  const problems = [
    ...(municipalityType ? [] : [`vrsta „${old.prefix ?? ""}“ nije Grad, Opština ni Općina`]),
    ...(status ? [] : [`nepoznat status „${old.status ?? ""}“`]),
  ];

  const place = old.name.trim().replace(NAME_PREFIX, "");
  // Stara adresa ostaje ista ako je ispravna; inače se pravi iz mjesta, kao u formi.
  const oldSlug = slugSchema.safeParse(old.slug ?? "");
  const year = old.foundation_year;
  const isYearValid = year === null || (year >= BANK_FOUNDED_YEAR_MIN && year <= BANK_FOUNDED_YEAR_MAX);
  const parsed = bankSchema.safeParse({
    place,
    slug: oldSlug.success ? oldSlug.data : bankSlugFromPlace(place),
    // Zamjena služi samo da shema provjeri i ostala polja; red s problemom se ne uvozi.
    municipalityType: municipalityType ?? MUNICIPALITY_TYPE.CITY,
    status: status ?? BANK_STATUS.IN_PREPARATION,
    code: old.ob_id,
    foundedYear: isYearValid ? year : null,
    address: old.address,
  });
  if (!parsed.success) problems.push(...describeIssues(parsed.error));
  if (!parsed.success || problems.length > 0) return { problems };
  const bank = parsed.data;
  return {
    value: bank,
    notes: [
      ...(oldSlug.success ? [] : [`stara adresa „${old.slug ?? ""}“ nije ispravna; nova je „${bank.slug}“`]),
      ...(isYearValid ? [] : [`godina osnivanja ${year} nije ispravna, ostaje prazna`]),
      ...(NAME_PREFIX.test(old.name.trim()) ? [] : ["naziv ne počinje s „Omladinska banka“; da li je ovo prava banka?"]),
      ...(SUSPICIOUS_PLACE.test(bank.place) ? [`„${bank.place}“ ne izgleda kao samo mjesto`] : []),
    ],
  };
}

export interface ConvertedYear {
  details: BankYearDetails;
  budget: BankYearBudget;
}

/** Nula u starom znači isto što i prazno: narandžasti nema granicu, a za plavi važi zadani iznos. */
const limit = (amount: number | null) => amount || null;

export function convertYear(old: OldBankYear): Converted<ConvertedYear> {
  if (old.year < BANK_YEAR_MIN || old.year > BANK_YEAR_MAX) {
    return { problems: [`godina nije između ${BANK_YEAR_MIN} i ${BANK_YEAR_MAX}`] };
  }
  const details = bankYearDetailsSchema.safeParse({
    fundingPackage: old.package,
    description: old.description === null ? null : htmlToText(old.description),
    oogProtocol: old.protocol_oog,
    oogProtocolDate: old.date_oog,
    fmProtocol: old.protocol_fm,
    fmProtocolDate: old.date_fm,
    mayorName: old.mayor_name,
    mayorPhone: old.mayor_phone,
    mayorEmail: old.mayor_email,
    representativeName: old.rep_position,
    // Logotipi dolaze s prenosom fajlova.
    logoBank: null,
    logoMunicipality: null,
    orangePlannedCount: old.grants_projects_count,
    orangeMinAmount: limit(old.min_grant_amount),
    orangeMaxAmount: limit(old.max_grant_amount),
    bluePlannedCount: old.grants_micro_basic_count,
    blueMinAmount: limit(old.min_grant_amount_micro),
    blueMaxAmount: limit(old.max_grant_amount_micro),
  });
  const budget = bankYearBudgetSchema.safeParse({
    programOog: old.budget_program_oog,
    projectsOog: old.budget_projects_oog,
    businessesOog: old.budget_micro_oog_total,
    programFm: old.budget_program_fm,
    projectsFm: old.budget_projects_fm,
    businessesFm: old.budget_micro_fm_total,
  });
  if (!details.success || !budget.success) {
    return { problems: [details, budget].flatMap((result) => (result.success ? [] : describeIssues(result.error))) };
  }
  const notes = wrongTotals(old, budget.data);
  if (hasImage(old.description ?? "")) notes.push("slika iz opisa nije prenesena");
  return { value: { details: details.data, budget: budget.data }, notes };
}

/** Iznosi su decimalni brojevi, pa se porede u feninzima. */
const inCents = (amount: number | null) => Math.round((amount ?? 0) * 100);

export function budgetCents(budget: BankYearBudget): number {
  return Object.values(budget).reduce<number>((sum, amount) => sum + inCents(amount), 0);
}

/** Zbirovi se u novoj bazi računaju; stari upisan zbir koji se ne slaže ide u izvještaj. */
function wrongTotals(old: OldBankYear, budget: BankYearBudget): string[] {
  const totals: [string, number | null, (number | null)[]][] = [
    ["program", old.budget_program_total, [budget.programOog, budget.programFm]],
    ["projekti", old.budget_projects_total, [budget.projectsOog, budget.projectsFm]],
    ["biznisi", old.budget_micro_total, [budget.businessesOog, budget.businessesFm]],
    ["OOG", old.budget_total_oog, [budget.programOog, budget.projectsOog, budget.businessesOog]],
    ["Mozaik", old.budget_total_mozaik, [budget.programFm, budget.projectsFm, budget.businessesFm]],
    ["ukupno", old.budget_total_bank, Object.values(budget)],
  ];
  return totals.flatMap(([name, saved, parts]) => {
    const computed = parts.reduce<number>((sum, part) => sum + inCents(part), 0);
    return saved === null || inCents(saved) === computed
      ? []
      : [`stari zbir „${name}“ je ${saved}, a iznosi daju ${computed / 100}`];
  });
}
