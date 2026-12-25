import type { BudgetSource } from "../constants/bank.const";

/** Udio općine i Fondacije Mozaik u planu, u cijelim procentima koji zajedno daju 100; bez plana su 0. */
export function sourcePercents(oog: number | null, fm: number | null): Record<BudgetSource, number> {
  const total = (oog ?? 0) + (fm ?? 0);
  if (total === 0) return { oog: 0, fm: 0 };
  const oogPercent = Math.round(((oog ?? 0) / total) * 100);
  return { oog: oogPercent, fm: 100 - oogPercent };
}
