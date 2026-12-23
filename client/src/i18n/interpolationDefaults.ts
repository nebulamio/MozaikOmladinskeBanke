import { APP_NAME } from "@shared/constants/app.const";
import { AUTH_CODE_TTL_MINUTES } from "@shared/constants/authCode.const";
import { PASSWORD_MIN_LENGTH } from "@shared/constants/password.const";
import { REGISTRATION_MIN_AGE_YEARS } from "@shared/constants/user.const";

/** Vrijednosti dostupne svakoj poruci kao `{{ime}}`; granice dolaze iz istih konstanti kao validacija. */
export const INTERPOLATION_DEFAULTS = {
  appName: APP_NAME,
  minAge: REGISTRATION_MIN_AGE_YEARS,
  passwordMinLength: PASSWORD_MIN_LENGTH,
  codeTtlMinutes: AUTH_CODE_TTL_MINUTES,
} as const;
