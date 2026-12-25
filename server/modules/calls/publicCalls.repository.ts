import { and, desc, eq, sql } from "drizzle-orm";
import type { PublicCall, PublicCallBank, PublicCallStats } from "@shared/api/callContract";
import { CALL_STATUS } from "@shared/constants/call.const";
import { bankYearBudgets, banks, callBanks, calls } from "@shared/schema/index";
import type { PublicCallListQuery } from "@shared/validation/callQuery.schema";
import type { DbExecutor } from "../../db/client";
import { countWhere } from "../../db/countWhere";
import { findPublicLogos } from "../banks/bankLogos.repository";
import { toPageImage } from "../images/pageImage";
import {
  callStatusSql,
  imageColumns,
  isAcceptingApplicationsSql,
  isActiveCall,
  isCallBudgetOf,
  sumAmountSql,
} from "./callSql";
import { withCallTotals } from "./callTotals.repository";

/** Ono što o pozivu vidi svako; budžet i broj banaka se dodaju poslije (`withCallTotals`). */
const PUBLIC_COLUMNS = {
    id: calls.id,
    slug: calls.slug,
    title: calls.title,
    description: calls.description,
    grantType: calls.grantType,
    year: calls.year,
    status: callStatusSql,
    ...imageColumns,
    applicationStartAt: calls.applicationStartAt,
    applicationEndAt: calls.applicationEndAt,
    minTeamMembers: calls.minTeamMembers,
    maxTeamMembers: calls.maxTeamMembers,
    minAge: calls.minAge,
    maxAge: calls.maxAge,
};

type PublicRow = Omit<PublicCall, "image" | "applicationStartAt" | "applicationEndAt"> &
  Parameters<typeof toPageImage>[0] & { applicationStartAt: Date | null; applicationEndAt: Date | null };

function toPublicCall<TRow extends PublicRow>(row: TRow) {
  const { imageId: _imageId, imageWidth: _imageWidth, imageHeight: _imageHeight, applicationStartAt, applicationEndAt, ...call } = row;
  return {
    ...call,
    image: toPageImage(row),
    applicationStartAt: applicationStartAt?.toISOString() ?? null,
    applicationEndAt: applicationEndAt?.toISOString() ?? null,
  };
}

/** Pozivi jednog statusa, od najnovijeg. */
export async function findPublicCalls(
  executor: DbExecutor,
  { page, pageSize, status, grantType }: PublicCallListQuery,
): Promise<{ items: PublicCall[]; total: number }> {
  const where = and(
    isActiveCall,
    sql`${callStatusSql} = ${status}`,
    grantType === undefined ? undefined : eq(calls.grantType, grantType),
  );
  const [rows, total] = await Promise.all([
    executor
      .select(PUBLIC_COLUMNS)
      .from(calls)
      .where(where)
      .orderBy(desc(calls.createdAt), desc(calls.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    executor.$count(calls, where),
  ]);
  return { items: (await withCallTotals(executor, rows)).map(toPublicCall), total };
}

export async function countPublicCalls(executor: DbExecutor): Promise<PublicCallStats> {
  const countOf = (status: PublicCall["status"]) => countWhere(sql`${callStatusSql} = ${status}`);
  const [counts] = await executor
    .select({
      [CALL_STATUS.OPEN]: countOf(CALL_STATUS.OPEN),
      [CALL_STATUS.SCHEDULED]: countOf(CALL_STATUS.SCHEDULED),
      [CALL_STATUS.CLOSED]: countOf(CALL_STATUS.CLOSED),
    })
    .from(calls)
    .where(isActiveCall);
  if (!counts) throw new Error("Call count returned no row");
  return counts;
}

export async function findPublicCall(executor: DbExecutor, slug: string) {
  const rows = await executor
    .select({ ...PUBLIC_COLUMNS, isAcceptingApplications: isAcceptingApplicationsSql })
    .from(calls)
    .where(and(eq(calls.slug, slug), isActiveCall));
  const [row] = await withCallTotals(executor, rows);
  return row && toPublicCall(row);
}

/** Ono iz čega se pravi zaglavlje stranice poziva. */
export async function findCallHeadData(executor: DbExecutor, slug: string) {
  const [row] = await executor
    .select({ id: calls.id, slug: calls.slug, title: calls.title, description: calls.description, ...imageColumns })
    .from(calls)
    .where(and(eq(calls.slug, slug), isActiveCall));
  return row && { id: row.id, slug: row.slug, title: row.title, description: row.description, image: toPageImage(row) };
}

/** Banke poziva po abecedi, svaka sa svojim planom za godinu i vrstu granta poziva. */
export async function findPublicCallBanks(executor: DbExecutor, callId: number): Promise<PublicCallBank[]> {
  const rows = await executor
    .select({
      id: banks.id,
      place: banks.place,
      budget: sumAmountSql,
    })
    .from(callBanks)
    .innerJoin(calls, eq(calls.id, callBanks.callId))
    .innerJoin(banks, eq(banks.id, callBanks.bankId))
    .leftJoin(bankYearBudgets, isCallBudgetOf(banks.id))
    .where(eq(callBanks.callId, callId))
    .groupBy(banks.id)
    .orderBy(banks.place, banks.id);
  const logos = await findPublicLogos(executor, rows.map(({ id }) => id));
  return rows.map((bank) => ({ ...bank, logo: logos.get(bank.id) ?? null }));
}
