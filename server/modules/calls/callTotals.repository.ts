import { countDistinct, eq, inArray } from "drizzle-orm";
import { bankYearBudgets, callBanks, calls } from "@shared/schema/index";
import type { DbExecutor } from "../../db/client";
import { isCallBudgetOf, sumAmountSql } from "./callSql";

export interface CallTotals {
  bankCount: number;
  budget: number;
}
const NO_BANKS: CallTotals = { bankCount: 0, budget: 0 };

/**
 * Broj banaka i budžet poziva: zbir planova njegovih banaka za godinu i vrstu granta poziva.
 * Računa se samo za tražene pozive (jednu stranicu liste), a poziv bez banaka dobija nule.
 */
export async function withCallTotals<TCall extends { id: number }>(
  executor: DbExecutor,
  callRows: readonly TCall[],
): Promise<(TCall & CallTotals)[]> {
  if (callRows.length === 0) return [];
  const totals = await executor
    .select({ callId: callBanks.callId, bankCount: countDistinct(callBanks.bankId), budget: sumAmountSql })
    .from(callBanks)
    .innerJoin(calls, eq(calls.id, callBanks.callId))
    .leftJoin(bankYearBudgets, isCallBudgetOf(callBanks.bankId))
    .where(inArray(callBanks.callId, callRows.map(({ id }) => id)))
    .groupBy(callBanks.callId);
  const byCall = new Map(totals.map(({ callId, ...rest }) => [callId, rest]));
  return callRows.map((call) => ({ ...call, ...(byCall.get(call.id) ?? NO_BANKS) }));
}
