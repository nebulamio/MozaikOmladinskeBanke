import { and, desc, eq, exists, notInArray, or, sql, type SQL } from "drizzle-orm";
import type { CallBankOption, CallListItem } from "@shared/api/callContract";
import { BANK_STATUS, GRANT_BUDGET_CATEGORY } from "@shared/constants/bank.const";
import type { auditColumns, softDeleteColumns } from "@shared/schema/audit";
import { bankYearBudgets, bankYearGrants, bankYears, banks, callBanks, calls } from "@shared/schema/index";
import type { CallBankOptionsQuery, CallListQuery } from "@shared/validation/callQuery.schema";
import type { DbExecutor, Transaction } from "../../db/client";
import { containsFoldedText } from "../../db/search";
import { startOfDay } from "../../db/dateRange";
import { callStatusSql, isActiveCall, isBudgetOf, sumAmountSql } from "./callSql";
import { withCallTotals } from "./callTotals.repository";

type CallRow = typeof calls.$inferSelect;
/** Kolone koje upisuje forma poziva. */
export type CallValues = Omit<typeof calls.$inferInsert, "id" | "version" | AuditField>;
type AuditField = keyof ReturnType<typeof auditColumns> | keyof ReturnType<typeof softDeleteColumns>;

/** Period prijava se bar jednim danom poklapa s izabranim rasponom; poziv bez datuma ne odgovara nijednom. */
function applicationsOverlap(from: string | undefined, to: string | undefined): SQL | undefined {
  return and(
    from ? sql`coalesce(${calls.applicationEndAt}, ${calls.applicationStartAt}) >= ${startOfDay(from)}` : undefined,
    to ? sql`coalesce(${calls.applicationStartAt}, ${calls.applicationEndAt}) < ${startOfDay(to, 1)}` : undefined,
  );
}

export async function findCalls(
  executor: DbExecutor,
  { page, pageSize, q, grantType, year, status, applicationsFrom, applicationsTo }: CallListQuery,
): Promise<{ items: CallListItem[]; total: number }> {
  const where = and(
    isActiveCall,
    q === undefined ? undefined : containsFoldedText(calls.title, q),
    grantType === undefined ? undefined : eq(calls.grantType, grantType),
    year === undefined ? undefined : eq(calls.year, year),
    status === undefined ? undefined : sql`${callStatusSql} = ${status}`,
    applicationsOverlap(applicationsFrom, applicationsTo),
  );
  const [rows, total] = await Promise.all([
    executor
      .select({
        id: calls.id,
        title: calls.title,
        slug: calls.slug,
        grantType: calls.grantType,
        year: calls.year,
        status: callStatusSql,
        applicationStartAt: calls.applicationStartAt,
        applicationEndAt: calls.applicationEndAt,
      })
      .from(calls)
      .where(where)
      .orderBy(desc(calls.createdAt), desc(calls.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    executor.$count(calls, where),
  ]);
  const items = (await withCallTotals(executor, rows)).map(({ applicationStartAt, applicationEndAt, ...row }) => ({
    ...row,
    applicationStartAt: applicationStartAt?.toISOString() ?? null,
    applicationEndAt: applicationEndAt?.toISOString() ?? null,
  }));
  return { items, total };
}

export async function findCall(executor: DbExecutor, callId: number): Promise<CallRow | undefined> {
  const [call] = await executor.select().from(calls).where(and(eq(calls.id, callId), isActiveCall));
  return call;
}

export async function findCallBankIds(executor: DbExecutor, callId: number): Promise<number[]> {
  const rows = await executor
    .select({ bankId: callBanks.bankId })
    .from(callBanks)
    .where(eq(callBanks.callId, callId))
    .orderBy(callBanks.bankId);
  return rows.map(({ bankId }) => bankId);
}

export async function insertCall(tx: Transaction, values: CallValues, actorId: number): Promise<number> {
  const [created] = await tx
    .insert(calls)
    .values({ ...values, createdBy: actorId, updatedBy: actorId })
    .returning({ id: calls.id });
  if (!created) throw new Error("Call insert returned no row");
  return created.id;
}

/** Vraća `false` ako poziva nema ili `version` više nije zadnja. */
export async function updateCallRow(
  executor: DbExecutor,
  callId: number,
  values: CallValues,
  version: number,
  actorId: number,
): Promise<boolean> {
  const rows = await executor
    .update(calls)
    .set({ ...values, version: sql`${calls.version} + 1`, updatedBy: actorId })
    .where(and(eq(calls.id, callId), eq(calls.version, version), isActiveCall))
    .returning({ id: calls.id });
  return rows.length > 0;
}

/** Red ostaje; vraća `false` ako poziva nema ili je već obrisan. */
export async function markCallDeleted(executor: DbExecutor, callId: number, actorId: number): Promise<boolean> {
  const rows = await executor
    .update(calls)
    .set({ deletedAt: sql`now()`, deletedBy: actorId })
    .where(and(eq(calls.id, callId), isActiveCall))
    .returning({ id: calls.id });
  return rows.length > 0;
}

/** Banke poziva postaju tačno `bankIds`: skinute se brišu, a nove dodaju. */
export async function replaceCallBanks(tx: Transaction, callId: number, bankIds: readonly number[], actorId: number): Promise<void> {
  await tx.delete(callBanks).where(and(eq(callBanks.callId, callId), notInArray(callBanks.bankId, [...bankIds])));
  await tx
    .insert(callBanks)
    .values(bankIds.map((bankId) => ({ callId, bankId, createdBy: actorId })))
    .onConflictDoNothing();
}

/**
 * Banke koje poziv smije imati: aktivne s izabranom godinom, a uz `callId` i one koje taj poziv već ima,
 * da banka koja je u međuvremenu prestala biti aktivna ne spriječi izmjenu poziva.
 */
export async function findCallBankOptions(
  executor: DbExecutor,
  { year, grantType, callId }: CallBankOptionsQuery,
): Promise<CallBankOption[]> {
  const isOnCall =
    callId === undefined
      ? undefined
      : exists(
          executor
            .select({ found: sql`1` })
            .from(callBanks)
            .where(and(eq(callBanks.callId, callId), eq(callBanks.bankId, banks.id))),
        );
  return executor
    .select({
      id: banks.id,
      place: banks.place,
      budget: sumAmountSql,
      plannedCount: bankYearGrants.plannedCount,
    })
    .from(banks)
    .innerJoin(bankYears, and(eq(bankYears.bankId, banks.id), eq(bankYears.year, year)))
    .leftJoin(bankYearBudgets, isBudgetOf(banks.id, year, GRANT_BUDGET_CATEGORY[grantType]))
    .leftJoin(
      bankYearGrants,
      and(eq(bankYearGrants.bankId, banks.id), eq(bankYearGrants.year, year), eq(bankYearGrants.grantType, grantType)),
    )
    .where(or(eq(banks.status, BANK_STATUS.ACTIVE), isOnCall))
    .groupBy(banks.id, bankYearGrants.plannedCount)
    .orderBy(banks.place, banks.id);
}
