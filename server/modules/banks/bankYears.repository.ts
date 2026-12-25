import { and, desc, eq, max, sql } from "drizzle-orm";
import type { BankYear } from "@shared/api/bankContract";
import {
  BUDGET_CATEGORY,
  BUDGET_SOURCE,
  GRANT_TYPE,
  type BudgetCategory,
  type BudgetSource,
} from "@shared/constants/bank.const";
import { BUDGET_FIELDS, GRANT_FIELDS } from "@shared/constants/bankYearFields.const";
import { bankYearBudgets, bankYearGrants, bankYears, banks } from "@shared/schema/index";
import type { BankYearBudget, BankYearDetails } from "@shared/validation/bankYear.schema";
import type { DbExecutor, Transaction } from "../../db/client";
import { findLogos, saveLogos } from "./bankLogos.repository";
import { currentYearSql } from "./banks.repository";

export interface BankYearKey {
  bankId: number;
  year: number;
}

const BUDGET_ITEMS = Object.values(BUDGET_SOURCE).flatMap((source) =>
  Object.values(BUDGET_CATEGORY).map((category) => ({ source, category, field: BUDGET_FIELDS[source][category] })),
);

const isYear = ({ bankId, year }: BankYearKey) => and(eq(bankYears.bankId, bankId), eq(bankYears.year, year));

/** Kolone reda godine; grantovi i logotipi iz istog unosa idu u svoje tabele. */
function yearColumns(details: BankYearDetails) {
  return {
    fundingPackage: details.fundingPackage,
    description: details.description,
    oogProtocol: details.oogProtocol,
    oogProtocolDate: details.oogProtocolDate,
    fmProtocol: details.fmProtocol,
    fmProtocolDate: details.fmProtocolDate,
    mayorName: details.mayorName,
    mayorPhone: details.mayorPhone,
    mayorEmail: details.mayorEmail,
    representativeName: details.representativeName,
  };
}

export async function bankYearExists(executor: DbExecutor, key: BankYearKey): Promise<boolean> {
  const rows = await executor.select({ year: bankYears.year }).from(bankYears).where(isYear(key));
  return rows.length > 0;
}

export async function findBankYear(executor: DbExecutor, key: BankYearKey): Promise<BankYear | undefined> {
  const [row] = await executor
    .select({
      municipalityType: banks.municipalityType,
      version: bankYears.version,
      year: {
        fundingPackage: bankYears.fundingPackage,
        description: bankYears.description,
        oogProtocol: bankYears.oogProtocol,
        oogProtocolDate: bankYears.oogProtocolDate,
        fmProtocol: bankYears.fmProtocol,
        fmProtocolDate: bankYears.fmProtocolDate,
        mayorName: bankYears.mayorName,
        mayorPhone: bankYears.mayorPhone,
        mayorEmail: bankYears.mayorEmail,
        representativeName: bankYears.representativeName,
      },
    })
    .from(bankYears)
    .innerJoin(banks, eq(banks.id, bankYears.bankId))
    .where(isYear(key));
  if (!row) return undefined;

  // Verzija je pročitana prva: ako neko sačuva između upita, čuvanje sa starom verzijom se odbija.
  const grants = await findGrants(executor, key);
  const logos = await findLogos(executor, key);
  const budget = await findBudget(executor, key);
  return {
    municipalityType: row.municipalityType,
    version: row.version,
    details: { ...row.year, ...logos, ...grants },
    budget,
  };
}

export async function findGrants(executor: DbExecutor, { bankId, year }: BankYearKey) {
  const rows = await executor
    .select()
    .from(bankYearGrants)
    .where(and(eq(bankYearGrants.bankId, bankId), eq(bankYearGrants.year, year)));
  const orange = rows.find(({ grantType }) => grantType === GRANT_TYPE.ORANGE);
  const blue = rows.find(({ grantType }) => grantType === GRANT_TYPE.BLUE);
  return {
    orangePlannedCount: orange?.plannedCount ?? null,
    orangeMinAmount: orange?.minAmount ?? null,
    orangeMaxAmount: orange?.maxAmount ?? null,
    bluePlannedCount: blue?.plannedCount ?? null,
    blueMinAmount: blue?.minAmount ?? null,
    blueMaxAmount: blue?.maxAmount ?? null,
  };
}

export async function findBudget(executor: DbExecutor, { bankId, year }: BankYearKey): Promise<BankYearBudget> {
  const rows = await executor
    .select({ category: bankYearBudgets.category, source: bankYearBudgets.source, amount: bankYearBudgets.amount })
    .from(bankYearBudgets)
    .where(and(eq(bankYearBudgets.bankId, bankId), eq(bankYearBudgets.year, year)));
  const amountOf = (source: BudgetSource, category: BudgetCategory) =>
    rows.find((row) => row.source === source && row.category === category)?.amount ?? null;
  return {
    programOog: amountOf(BUDGET_SOURCE.OOG, BUDGET_CATEGORY.PROGRAM),
    projectsOog: amountOf(BUDGET_SOURCE.OOG, BUDGET_CATEGORY.PROJECTS),
    businessesOog: amountOf(BUDGET_SOURCE.OOG, BUDGET_CATEGORY.BUSINESSES),
    programFm: amountOf(BUDGET_SOURCE.FM, BUDGET_CATEGORY.PROGRAM),
    projectsFm: amountOf(BUDGET_SOURCE.FM, BUDGET_CATEGORY.PROJECTS),
    businessesFm: amountOf(BUDGET_SOURCE.FM, BUDGET_CATEGORY.BUSINESSES),
  };
}

/** Dok traje transakcija, niko drugi ne može dodati godinu istoj banci. */
export async function lockBank(tx: Transaction, bankId: number): Promise<boolean> {
  const rows = await tx.select({ id: banks.id }).from(banks).where(eq(banks.id, bankId)).for("update");
  return rows.length > 0;
}

export async function findYearRange(tx: Transaction, bankId: number): Promise<{ newest: number | null; current: number }> {
  const [range] = await tx
    .select({ newest: max(bankYears.year), current: currentYearSql })
    .from(bankYears)
    .where(eq(bankYears.bankId, bankId));
  if (!range) throw new Error("Aggregate query returned no row");
  return range;
}

export async function insertBankYear(
  tx: Transaction,
  key: BankYearKey,
  details: BankYearDetails,
  actorId: number | null,
): Promise<void> {
  await tx.insert(bankYears).values({ ...key, ...yearColumns(details), createdBy: actorId, updatedBy: actorId });
  await saveGrants(tx, key, details, actorId);
  await saveLogos(tx, key, details, actorId);
}

/** Nova verzija, ili `undefined` ako godine nema ili `version` više nije zadnja. */
export async function updateYearRow(
  tx: Transaction,
  key: BankYearKey,
  version: number,
  actorId: number,
  details?: BankYearDetails,
): Promise<number | undefined> {
  const [row] = await tx
    .update(bankYears)
    .set({ ...(details && yearColumns(details)), version: sql`${bankYears.version} + 1`, updatedBy: actorId })
    .where(and(isYear(key), eq(bankYears.version, version)))
    .returning({ version: bankYears.version });
  return row?.version;
}

/** Red koji se nije promijenio ostaje netaknut, da `updated_by` pokazuje ko ga je stvarno mijenjao. */
export async function saveGrants(
  tx: Transaction,
  key: BankYearKey,
  details: BankYearDetails,
  actorId: number | null,
): Promise<void> {
  const rows = Object.values(GRANT_TYPE).map((grantType) => {
    const fields = GRANT_FIELDS[grantType];
    return {
      ...key,
      grantType,
      plannedCount: details[fields.plannedCount],
      minAmount: details[fields.minAmount],
      maxAmount: details[fields.maxAmount],
      createdBy: actorId,
      updatedBy: actorId,
    };
  });
  await tx
    .insert(bankYearGrants)
    .values(rows)
    .onConflictDoUpdate({
      target: [bankYearGrants.bankId, bankYearGrants.year, bankYearGrants.grantType],
      set: {
        plannedCount: sql`excluded.planned_count`,
        minAmount: sql`excluded.min_amount`,
        maxAmount: sql`excluded.max_amount`,
        updatedAt: sql`now()`,
        updatedBy: actorId,
      },
      setWhere: sql`(${bankYearGrants.plannedCount}, ${bankYearGrants.minAmount}, ${bankYearGrants.maxAmount})
        is distinct from (excluded.planned_count, excluded.min_amount, excluded.max_amount)`,
    });
}

export async function saveBudget(
  tx: Transaction,
  key: BankYearKey,
  budget: BankYearBudget,
  actorId: number | null,
): Promise<void> {
  const rows = BUDGET_ITEMS.map(({ source, category, field }) => ({
    ...key,
    source,
    category,
    amount: budget[field],
    createdBy: actorId,
    updatedBy: actorId,
  }));
  await tx
    .insert(bankYearBudgets)
    .values(rows)
    .onConflictDoUpdate({
      target: [bankYearBudgets.bankId, bankYearBudgets.year, bankYearBudgets.category, bankYearBudgets.source],
      set: { amount: sql`excluded.amount`, updatedAt: sql`now()`, updatedBy: actorId },
      setWhere: sql`${bankYearBudgets.amount} is distinct from excluded.amount`,
    });
}

/** Godine koje ima bar jedna banka, od najnovije. */
export async function findBankYearList(executor: DbExecutor): Promise<number[]> {
  const rows = await executor.selectDistinct({ year: bankYears.year }).from(bankYears).orderBy(desc(bankYears.year));
  return rows.map(({ year }) => year);
}
