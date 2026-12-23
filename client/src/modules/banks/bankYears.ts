import { BANK_YEARS_AHEAD } from "@shared/constants/bank.const";
import { APP_TIME_ZONE } from "@shared/constants/timeZone.const";

const YEAR = new Intl.DateTimeFormat("en", { timeZone: APP_TIME_ZONE, year: "numeric" });
/** Prva godina u filteru, kao u starom sistemu. */
const FIRST_FILTER_YEAR = 2023;

export const currentYear = () => Number(YEAR.format(new Date()));
export const lastAllowedYear = () => currentYear() + BANK_YEARS_AHEAD;

export const newestYear = (years: readonly number[]): number | null => (years.length === 0 ? null : Math.max(...years));

/** Najnovija + 1, a banka bez godina dobija tekuću. */
export function nextYear(years: readonly number[]): number {
  const newest = newestYear(years);
  return newest === null ? currentYear() : newest + 1;
}

/** Dijelovi panela jedne godine. */
export const YEAR_PART = { DETAILS: "details", BUDGET: "budget", TEAM: "team" } as const;
export type YearPart = (typeof YEAR_PART)[keyof typeof YEAR_PART];

/** Godine za filter, od najnovije. */
export const filterYearOptions = () =>
  Array.from({ length: lastAllowedYear() - FIRST_FILTER_YEAR + 1 }, (_, index) => {
    const year = String(lastAllowedYear() - index);
    return { value: year, label: year };
  });

export function yearState(year: number): "past" | "current" | "future" {
  if (year === currentYear()) return "current";
  return year < currentYear() ? "past" : "future";
}
