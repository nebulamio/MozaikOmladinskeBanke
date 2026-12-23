import { BUDGET_CATEGORY, BUDGET_SOURCE, type BudgetCategory, type BudgetSource } from "@shared/constants/bank.const";
import { BUDGET_FIELDS } from "@shared/constants/bankYearFields.const";
import { amountOrZero, type BankYearBudget } from "@shared/validation/bankYear.schema";

export const BUDGET_SOURCES = Object.values(BUDGET_SOURCE);
export const BUDGET_CATEGORIES = Object.values(BUDGET_CATEGORY);

/** Zbir u feninzima, da se decimale ne razlikuju od upisanih. */
const sum = (amounts: readonly number[]) => amounts.reduce((total, amount) => total + Math.round(amount * 100), 0) / 100;

/** Zbirovi plana, i dok se kuca; prazno i neispravno polje je 0. */
export function budgetTotals(values: Partial<Record<keyof BankYearBudget, unknown>>) {
  const amount = (source: BudgetSource, category: BudgetCategory) => amountOrZero(values[BUDGET_FIELDS[source][category]]);
  const ofSource = (source: BudgetSource) => sum(BUDGET_CATEGORIES.map((category) => amount(source, category)));
  const ofCategory = (category: BudgetCategory) => sum(BUDGET_SOURCES.map((source) => amount(source, category)));
  return { ofSource, ofCategory, all: sum(BUDGET_SOURCES.map(ofSource)) };
}
