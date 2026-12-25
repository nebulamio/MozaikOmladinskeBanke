import { and, eq, isNotNull, sql } from "drizzle-orm";
import { bankSlugFromPlace } from "@shared/banks/bankSlug";
import { bankYearBudgets, bankYears, banks } from "@shared/schema/index";
import type { BankInput } from "@shared/validation/bank.schema";
import type { Transaction } from "../../db/client";
import { findBankYear, insertBankYear, saveBudget, type BankYearKey } from "../../modules/banks/bankYears.repository";
import type { ConvertedYear } from "./convertBank";

/** Uvezen red nema osobu koja ga je napravila. */
const NO_ACTOR = null;

interface OldTimes {
  created_at: Date | null;
  updated_at: Date | null;
}

/** Vrijeme iz starog sistema; red bez njega dobija vrijeme uvoza. */
function oldTimes({ created_at, updated_at }: OldTimes) {
  const createdAt = created_at ?? updated_at ?? new Date();
  return { createdAt, updatedAt: updated_at ?? createdAt };
}

export async function findImportedBanks(tx: Transaction): Promise<Map<number, number>> {
  const rows = await tx.select({ id: banks.id, legacyId: banks.legacyId }).from(banks).where(isNotNull(banks.legacyId));
  return new Map(rows.flatMap(({ id, legacyId }) => (legacyId === null ? [] : [[legacyId, id]])));
}

/** `undefined` ako mjesto, OB ID ili javnu adresu već ima druga banka u novoj bazi. */
export async function insertImportedBank(
  tx: Transaction,
  legacyId: number,
  bank: BankInput,
  times: OldTimes,
): Promise<number | undefined> {
  const [created] = await tx
    .insert(banks)
    .values({ ...bank, slug: bankSlugFromPlace(bank.place), legacyId, ...oldTimes(times) })
    .onConflictDoNothing()
    .returning({ id: banks.id });
  return created?.id;
}

const isYear = ({ bankId, year }: BankYearKey) => and(eq(bankYears.bankId, bankId), eq(bankYears.year, year));

export async function findExistingYear(tx: Transaction, key: BankYearKey): Promise<ConvertedYear | undefined> {
  return findBankYear(tx, key);
}

export async function insertImportedYear(
  tx: Transaction,
  key: BankYearKey,
  { details, budget }: ConvertedYear,
  times: OldTimes,
): Promise<void> {
  await insertBankYear(tx, key, details, NO_ACTOR);
  await saveBudget(tx, key, budget, NO_ACTOR);
  await tx.update(bankYears).set(oldTimes(times)).where(isYear(key));
}

/** Zbir budžeta kako je upisan u bazu. */
export async function sumBudgetCents(tx: Transaction, { bankId, year }: BankYearKey): Promise<number> {
  const [row] = await tx
    .select({ cents: sql<number>`(coalesce(sum(${bankYearBudgets.amount}), 0) * 100)::float8` })
    .from(bankYearBudgets)
    .where(and(eq(bankYearBudgets.bankId, bankId), eq(bankYearBudgets.year, year)));
  return row?.cents ?? 0;
}
