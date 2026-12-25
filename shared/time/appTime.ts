import { APP_TIME_ZONE } from "../constants/timeZone.const";

/** Datum i vrijeme bez zone, kako ih daje polje za unos: `YYYY-MM-DDTHH:mm`. Uvijek znači vrijeme u `APP_TIME_ZONE`. */
const APP_TIME_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const APP_TIME_LENGTH = "YYYY-MM-DDTHH:mm".length;

const CLOCK = new Intl.DateTimeFormat("en", {
  timeZone: APP_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

/** Ono što u tom trenutku pokazuje sat u zoni aplikacije, zapisano kao da je UTC. */
function clockAt(instant: number): number {
  const parts = Object.fromEntries(CLOCK.formatToParts(instant).map(({ type, value }) => [type, Number(value)]));
  return Date.UTC(parts.year ?? 0, (parts.month ?? 1) - 1, parts.day, parts.hour, parts.minute, parts.second);
}

/** Trenutak kao vrijeme u zoni aplikacije, za polje za unos. */
export function toAppTime(instant: Date): string {
  return new Date(clockAt(instant.getTime())).toISOString().slice(0, APP_TIME_LENGTH);
}

/** Trenutak u zoni aplikacije, za dokument: `01.03.2027. 14:00`. */
export function formatAppTime(instant: Date): string {
  const [date = "", time] = toAppTime(instant).split("T");
  return `${date.split("-").reverse().join(".")}. ${time}`;
}

/**
 * Vrijeme u zoni aplikacije kao trenutak; `null` za vrijeme koje ne postoji
 * (31. februar ili sat koji se preskače pri prelasku na ljetno računanje).
 */
export function fromAppTime(appTime: string): Date | null {
  if (!APP_TIME_PATTERN.test(appTime)) return null;
  const clock = Date.parse(`${appTime}:00Z`);
  if (Number.isNaN(clock)) return null;
  // Pomak zone zavisi od trenutka, pa se drugi put računa za već pomjeren trenutak.
  const guess = clock - (clockAt(clock) - clock);
  const instant = new Date(clock - (clockAt(guess) - guess));
  return toAppTime(instant) === appTime ? instant : null;
}
