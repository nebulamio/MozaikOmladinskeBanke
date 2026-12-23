import { REGISTRATION_MIN_AGE_YEARS } from "@shared/constants/user.const";

/** Vrijednosti dostupne svakoj poruci kao `{{ime}}`; granice dolaze iz istih konstanti kao validacija. */
export const INTERPOLATION_DEFAULTS = {
  minAge: REGISTRATION_MIN_AGE_YEARS,
} as const;
