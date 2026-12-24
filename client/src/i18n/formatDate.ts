import { APP_TIME_ZONE } from "@shared/constants/timeZone.const";
import { i18n } from ".";

// Redoslijed i tačke su u katalogu, jer Chrome nema bosanski u `Intl`; odavde trebaju samo brojevi.
const NUMERIC_DATE = new Intl.DateTimeFormat("en", {
  timeZone: APP_TIME_ZONE,
  day: "numeric",
  month: "numeric",
  year: "numeric",
});

const NUMERIC_TIME = new Intl.DateTimeFormat("en", {
  timeZone: APP_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function partsOf(format: Intl.DateTimeFormat, iso: string): Record<string, string> {
  return Object.fromEntries(format.formatToParts(new Date(iso)).map(({ type, value }) => [type, value]));
}

/** Datum iz ISO vremena, na jeziku aplikacije, npr. „23. 12. 2026.“. */
export function formatDate(iso: string): string {
  const parts = partsOf(NUMERIC_DATE, iso);
  return i18n.t("format.date", { day: parts.day, month: parts.month, year: parts.year });
}

/** Datum i vrijeme, npr. „23. 12. 2026. 14:05“. */
export function formatDateTime(iso: string): string {
  const { hour, minute } = partsOf(NUMERIC_TIME, iso);
  return i18n.t("format.dateTime", { date: formatDate(iso), hour, minute });
}
