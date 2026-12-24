import { APP_TIME_ZONE } from "@shared/constants/timeZone.const";

/** `YYYY-MM-DD`, kako ga prima filter liste; `sv` piše datum baš tako. */
const ISO_DATE = new Intl.DateTimeFormat("sv", { timeZone: APP_TIME_ZONE });

/** Prvi dan perioda u koji se broji i današnji dan; računa se nad datumom, jer dan promjene sata nema 24 h. */
export function firstDayOfPeriod(days: number): string {
  const today = new Date(ISO_DATE.format(Date.now()));
  today.setUTCDate(today.getUTCDate() - (days - 1));
  return today.toISOString().slice(0, "YYYY-MM-DD".length);
}
