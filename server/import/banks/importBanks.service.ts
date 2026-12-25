import { LOGO_FIELDS } from "@shared/constants/bankYearFields.const";
import type { BankInput } from "@shared/validation/bank.schema";
import { db, type Transaction } from "../../db/client";
import type { BankYearKey } from "../../modules/banks/bankYears.repository";
import { DryRunRollback } from "../importFile";
import { budgetCents, convertBank, convertYear } from "./convertBank";
import {
  findExistingYear,
  findImportedBanks,
  insertImportedBank,
  insertImportedYear,
  sumBudgetCents,
} from "./importBanks.repository";
import type { OldBank, OldBanksExport, OldBankYear } from "./oldBanks.schema";

interface Counts {
  inOld: number;
  imported: number;
  alreadyImported: number;
  rejected: number;
}

export interface ImportReport {
  banks: Counts;
  years: Counts;
  /** Uvezene banke: stari naziv i šta je od njega nastalo. */
  importedBanks: { old: OldBank; bank: BankInput }[];
  rejected: string[];
  notes: string[];
}

/**
 * Sve ide u jednoj transakciji. Proba radi isti upis, s istim pravilima baze, pa ga poništi.
 * Dodaje se samo ono čega nema, pa ponovni uvoz ništa ne duplira i ne dira izmjene napravljene u novom sistemu.
 */
export async function importBanks(source: OldBanksExport, isDryRun: boolean): Promise<ImportReport> {
  const report: ImportReport = {
    banks: { inOld: source.banks.length, imported: 0, alreadyImported: 0, rejected: 0 },
    years: { inOld: source.years.length, imported: 0, alreadyImported: 0, rejected: 0 },
    importedBanks: [],
    rejected: [],
    notes: [],
  };
  try {
    await db.transaction(async (tx) => {
      const newIds = await importBankRows(tx, source, report);
      await importYearRows(tx, source, newIds, report);
      assertAllCounted(report);
      if (isDryRun) throw new DryRunRollback();
    });
  } catch (error) {
    if (!(error instanceof DryRunRollback)) throw error;
  }
  return report;
}

const bankLabel = ({ id, name }: OldBank) => `${name.trim()} (stari ID ${id})`;

/** Isto poređenje kao unique indeks: bez razlike u kvačicama i velikim slovima. */
const FOLDED: Record<string, string> = { č: "c", ć: "c", š: "s", ž: "z", đ: "d" };
const foldPlace = (place: string) => place.toLowerCase().replace(/[čćšžđ]/g, (letter) => FOLDED[letter] ?? letter);

/** Vrijednosti koje se pojavljuju više puta. */
function repeated(values: readonly string[]): Set<string> {
  return new Set(values.filter((value, index) => values.indexOf(value) !== index));
}

/** Vraća novi ID banke za svaki stari ID koji postoji u novoj bazi. */
async function importBankRows(tx: Transaction, source: OldBanksExport, report: ImportReport): Promise<Map<number, number>> {
  const newIds = await findImportedBanks(tx);
  report.banks.alreadyImported = source.banks.filter(({ id }) => newIds.has(id)).length;

  function reject(old: OldBank, reasons: string[]): void {
    report.banks.rejected += 1;
    report.rejected.push(`${bankLabel(old)}: ${reasons.join("; ")}`);
  }

  const converted = source.banks.map((old) => ({ old, result: convertBank(old) }));
  const valid = converted.flatMap(({ old, result }) => ("value" in result ? [{ old, ...result }] : []));
  const repeatedPlaces = repeated(valid.map(({ value }) => foldPlace(value.place)));
  const repeatedCodes = repeated(valid.flatMap(({ value }) => value.code ?? []));

  for (const { old, result } of converted) {
    if (newIds.has(old.id)) continue;
    if ("problems" in result) {
      reject(old, result.problems);
      continue;
    }
    if (repeatedPlaces.has(foldPlace(result.value.place))) {
      reject(old, [`više banaka ima mjesto „${result.value.place}“`]);
      continue;
    }
    const isCodeShared = result.value.code !== null && repeatedCodes.has(result.value.code);
    const bank = isCodeShared ? { ...result.value, code: null } : result.value;
    const id = await insertImportedBank(tx, old.id, bank, old);
    if (id === undefined) {
      reject(old, ["mjesto, OB ID ili javnu adresu već ima druga banka u novom sistemu"]);
      continue;
    }
    newIds.set(old.id, id);
    report.banks.imported += 1;
    report.importedBanks.push({ old, bank });
    report.notes.push(...result.notes.map((note) => `${bankLabel(old)}: ${note}`));
    if (isCodeShared) report.notes.push(`${bankLabel(old)}: OB ID „${result.value.code}“ ima više banaka, ostaje prazan`);
  }
  return newIds;
}

async function importYearRows(
  tx: Transaction,
  source: OldBanksExport,
  newIds: ReadonlyMap<number, number>,
  report: ImportReport,
): Promise<void> {
  for (const old of source.banks) {
    // Kad je ista godina upisana dvaput, važi najstariji red, kao i u starom adminu.
    const years = source.years.filter((year) => year.youth_bank_id === old.id).sort((a, b) => a.id - b.id);
    const bankId = newIds.get(old.id);
    if (bankId === undefined) {
      report.years.rejected += years.length;
      if (years.length > 0) report.rejected.push(`${bankLabel(old)}: zbog banke nisu uvezene ni godine ${yearList(years)}`);
      continue;
    }
    if (years.length === 0) report.notes.push(`${bankLabel(old)}: nema nijednu godinu`);
    report.notes.push(...onlyOnBank(old, years).map((note) => `${bankLabel(old)}: ${note}`));

    const oldestByYear = new Map<number, OldBankYear>();
    for (const oldYear of years) {
      const label = `${bankLabel(old)}, ${oldYear.year}.`;
      const oldest = oldestByYear.get(oldYear.year);
      if (oldest) {
        report.years.rejected += 1;
        report.rejected.push(`${label}: godina je upisana dvaput; važi red ${oldest.id}, a ne ${oldYear.id}. ${differences(oldest, oldYear)}`);
        continue;
      }
      oldestByYear.set(oldYear.year, oldYear);
      await importYear(tx, { bankId, year: oldYear.year }, oldYear, label, report);
    }
  }
}

async function importYear(
  tx: Transaction,
  key: BankYearKey,
  oldYear: OldBankYear,
  label: string,
  report: ImportReport,
): Promise<void> {
  const result = convertYear(oldYear);
  if ("problems" in result) {
    report.years.rejected += 1;
    report.rejected.push(`${label}: ${result.problems.join("; ")}`);
    return;
  }
  const existing = await findExistingYear(tx, key);
  if (existing) {
    report.years.alreadyImported += 1;
    const changed = [
      ...differentKeys(existing.details, result.value.details).filter((key) => !LOGO_COLUMNS.includes(key)),
      ...differentKeys(existing.budget, result.value.budget),
    ];
    if (changed.length > 0) report.notes.push(`${label}: već postoji u novom sistemu i razlikuje se od starog: ${changed.join(", ")}`);
    return;
  }
  await insertImportedYear(tx, key, result.value, oldYear);
  if ((await sumBudgetCents(tx, key)) !== budgetCents(result.value.budget)) {
    throw new Error(`Imported budget does not match the old one (old year id ${oldYear.id})`);
  }
  report.years.imported += 1;
  report.notes.push(...result.notes.map((note) => `${label}: ${note}`));
}

const yearList = (years: readonly OldBankYear[]) => years.map(({ year }) => year).join(", ");

/** Samo imena polja: vrijednosti mogu biti lični podaci. */
function differentKeys<T extends object>(first: T, second: T): string[] {
  return (Object.keys(first) as (keyof T & string)[]).filter((key) => first[key] !== second[key]);
}

/** Logotipi se ne uvoze, pa logo dodan u novom sistemu nije razlika. */
const LOGO_COLUMNS: readonly string[] = Object.values(LOGO_FIELDS);

const ROW_COLUMNS: readonly string[] = ["id", "created_at", "updated_at"];

function differences(first: OldBankYear, second: OldBankYear): string {
  const columns = differentKeys(first, second).filter((column) => !ROW_COLUMNS.includes(column));
  return columns.length === 0 ? "Podaci su isti." : `Razlikuju se: ${columns.join(", ")}.`;
}

const SHARED_COLUMNS = ["package", "description", "protocol_oog", "date_oog", "protocol_fm", "date_fm"] as const;

/** Nova baza ovo čuva samo na godini, a ne pogađa se kojoj godini pripada vrijednost s banke. */
function onlyOnBank(bank: OldBank, years: readonly OldBankYear[]): string[] {
  return SHARED_COLUMNS.flatMap((column) => {
    const value = bank[column]?.trim();
    if (!value) return [];
    const emptyYears = years.filter((year) => !year[column]?.trim());
    const isOnSomeYear = years.some((year) => year[column]?.trim() === value);
    if (isOnSomeYear && emptyYears.length === 0) return [];
    const where = isOnSomeYear ? "postoji i na godini" : "nije uvezeno, jer ga nema ni na jednoj godini";
    return [`„${column}“ upisano na banci ${where}${emptyYears.length > 0 ? `; prazno je za ${yearList(emptyYears)}` : ""}`];
  });
}

/** Nijedan stari red ne smije ostati nebrojan. */
function assertAllCounted({ banks, years }: ImportReport): void {
  for (const { inOld, imported, alreadyImported, rejected } of [banks, years]) {
    if (inOld !== imported + alreadyImported + rejected) throw new Error("Some old rows are missing from the report");
  }
}
