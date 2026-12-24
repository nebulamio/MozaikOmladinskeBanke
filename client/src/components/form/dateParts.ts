import { BIRTH_YEAR_MIN, REGISTRATION_MIN_AGE_YEARS } from "@shared/constants/user.const";

const DAYS_IN_LONGEST_MONTH = 31;
/** Vrijednost je dio ISO datuma, a ujedno ključ naziva u katalogu. */
export const MONTHS = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"] as const;

/** Mjesec ili dan kako stoji u ISO datumu. */
export const twoDigits = (value: number) => String(value).padStart(2, "0");

export const DAY_OPTIONS = Array.from({ length: DAYS_IN_LONGEST_MONTH }, (_, index) => ({
  value: twoDigits(index + 1),
  label: String(index + 1),
}));

export function getBirthYearOptions() {
  // Godina po UTC-u, kao u provjeri godina u `shared/validation/birthDate.ts`.
  const latestYear = new Date().getUTCFullYear() - REGISTRATION_MIN_AGE_YEARS;
  return Array.from({ length: latestYear - BIRTH_YEAR_MIN + 1 }, (_, index) => {
    const year = String(latestYear - index);
    return { value: year, label: year };
  });
}
