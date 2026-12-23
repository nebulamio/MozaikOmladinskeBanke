import { APP_TIME_ZONE } from "@shared/constants/timeZone.const";
import { i18n } from ".";

// Redoslijed i tačke su u katalogu, jer Chrome nema bosanski u `Intl`; odavde trebaju samo brojevi.
const NUMERIC_DATE = new Intl.DateTimeFormat("en", {
  timeZone: APP_TIME_ZONE,
  day: "numeric",
  month: "numeric",
  year: "numeric",
});

/** Datum iz ISO vremena, na jeziku aplikacije, npr. „23. 12. 2026.“. */
export function formatDate(iso: string): string {
  const parts = Object.fromEntries(NUMERIC_DATE.formatToParts(new Date(iso)).map(({ type, value }) => [type, value]));
  return i18n.t("format.date", { day: parts.day, month: parts.month, year: parts.year });
}
