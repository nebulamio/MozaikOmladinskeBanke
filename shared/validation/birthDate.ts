import { BIRTH_YEAR_MIN, REGISTRATION_MIN_AGE_YEARS } from "../constants/user.const";

const EARLIEST_BIRTH_DATE = `${BIRTH_YEAR_MIN}-01-01`;
const ISO_DATE_LENGTH = "YYYY-MM-DD".length;

/** Datumi su `YYYY-MM-DD`, pa se porede kao tekst. */
export function isBirthDateInRange(birthDate: string): boolean {
  return birthDate >= EARLIEST_BIRTH_DATE;
}

export function isOldEnough(birthDate: string, now: Date = new Date()): boolean {
  const [year, ...monthAndDay] = now.toISOString().slice(0, ISO_DATE_LENGTH).split("-");
  const latestAllowed = [Number(year) - REGISTRATION_MIN_AGE_YEARS, ...monthAndDay].join("-");
  return birthDate <= latestAllowed;
}
