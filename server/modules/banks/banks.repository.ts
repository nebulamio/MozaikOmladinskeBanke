import { and, asc, eq, exists, inArray, or, sql, type SQL } from "drizzle-orm";
import type { BankDetails, BankListItem } from "@shared/api/bankContract";
import { BANK_NAME_PREFIX } from "@shared/constants/bank.const";
import { APP_TIME_ZONE } from "@shared/constants/timeZone.const";
import { bankYears, banks } from "@shared/schema/index";
import type { BankInput, BankListQuery } from "@shared/validation/bank.schema";
import type { DbExecutor, Transaction } from "../../db/client";
import { containsFoldedText } from "../../db/search";

const summaryColumns = {
  id: banks.id,
  place: banks.place,
  slug: banks.slug,
  municipalityType: banks.municipalityType,
  code: banks.code,
  status: banks.status,
};

/** Puni naziv, po kojem se banka i traži. */
export const bankNameSql = sql`${BANK_NAME_PREFIX}::text || ' ' || ${banks.place}`;

export async function findBanks(
  executor: DbExecutor,
  { page, pageSize, q, status, year }: BankListQuery,
): Promise<{ items: Omit<BankListItem, "years" | "team">[]; total: number }> {
  const where: SQL | undefined = and(
    q === undefined ? undefined : or(containsFoldedText(bankNameSql, q), containsFoldedText(banks.code, q)),
    status === undefined ? undefined : eq(banks.status, status),
    year === undefined
      ? undefined
      : exists(
          executor
            .select({ found: sql`1` })
            .from(bankYears)
            .where(and(eq(bankYears.bankId, banks.id), eq(bankYears.year, year))),
        ),
  );
  const [items, total] = await Promise.all([
    executor
      .select(summaryColumns)
      .from(banks)
      .where(where)
      .orderBy(banks.place, banks.id)
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    executor.$count(banks, where),
  ]);
  return { items, total };
}

/** Godine za sve banke s jedne stranice liste, jednim upitom. */
export async function findYearsOfBanks(
  executor: DbExecutor,
  bankIds: readonly number[],
): Promise<Map<number, number[]>> {
  const byBank = new Map<number, number[]>(bankIds.map((id) => [id, []]));
  if (bankIds.length === 0) return byBank;
  const rows = await executor
    .select({ bankId: bankYears.bankId, year: bankYears.year })
    .from(bankYears)
    .where(inArray(bankYears.bankId, [...bankIds]))
    .orderBy(asc(bankYears.year));
  for (const { bankId, year } of rows) byBank.get(bankId)?.push(year);
  return byBank;
}

export async function findBank(executor: DbExecutor, bankId: number): Promise<BankDetails | undefined> {
  const [bank] = await executor
    .select({ ...summaryColumns, foundedYear: banks.foundedYear, address: banks.address, version: banks.version })
    .from(banks)
    .where(eq(banks.id, bankId));
  return bank;
}

export async function insertBank(tx: Transaction, input: BankInput, actorId: number): Promise<number> {
  const [created] = await tx
    .insert(banks)
    .values({ ...input, createdBy: actorId, updatedBy: actorId })
    .returning({ id: banks.id });
  if (!created) throw new Error("Bank insert returned no row");
  return created.id;
}

/** Tekuća godina po satu baze. */
export const currentYearSql = sql<number>`extract(year FROM now() AT TIME ZONE ${APP_TIME_ZONE})::integer`;

/** Prazna tekuća godina. */
export async function insertCurrentYear(tx: Transaction, bankId: number, actorId: number): Promise<void> {
  await tx.insert(bankYears).values({ bankId, year: currentYearSql, createdBy: actorId, updatedBy: actorId });
}

/** Vraća `false` ako banke nema ili `version` više nije zadnja. */
export async function updateBankRow(
  executor: DbExecutor,
  bankId: number,
  input: BankInput,
  version: number,
  actorId: number,
): Promise<boolean> {
  const rows = await executor
    .update(banks)
    .set({ ...input, version: sql`${banks.version} + 1`, updatedBy: actorId })
    .where(and(eq(banks.id, bankId), eq(banks.version, version)))
    .returning({ id: banks.id });
  return rows.length > 0;
}

/** Mjesta banaka po ID-u, za prikaze koji banku samo pominju. */
export async function findBankPlaces(executor: DbExecutor, bankIds: readonly number[]): Promise<Map<number, string>> {
  if (bankIds.length === 0) return new Map();
  const rows = await executor
    .select({ id: banks.id, place: banks.place })
    .from(banks)
    .where(inArray(banks.id, [...bankIds]));
  return new Map(rows.map(({ id, place }) => [id, place]));
}
