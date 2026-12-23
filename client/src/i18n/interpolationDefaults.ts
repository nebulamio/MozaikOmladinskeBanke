import { AUTH_CODE_TTL_MINUTES } from "@shared/constants/authCode.const";
import { BANK_FOUNDED_YEAR_MAX, BANK_FOUNDED_YEAR_MIN, BANK_YEARS_AHEAD } from "@shared/constants/bank.const";
import { IMAGE_MAX_MEGABYTES } from "@shared/constants/image.const";
import { PASSWORD_MIN_LENGTH } from "@shared/constants/password.const";
import { RATE_LIMIT_RULE } from "@shared/constants/rateLimit.const";
import { REGISTRATION_MIN_AGE_YEARS } from "@shared/constants/user.const";

/** Vrijednosti dostupne svakoj poruci kao `{{ime}}`; granice dolaze iz istih konstanti kao validacija. */
export const INTERPOLATION_DEFAULTS = {
  minAge: REGISTRATION_MIN_AGE_YEARS,
  foundedYearMin: BANK_FOUNDED_YEAR_MIN,
  foundedYearMax: BANK_FOUNDED_YEAR_MAX,
  bankYearsAhead: BANK_YEARS_AHEAD,
  imageMaxMegabytes: IMAGE_MAX_MEGABYTES,
  passwordMinLength: PASSWORD_MIN_LENGTH,
  codeTtlMinutes: AUTH_CODE_TTL_MINUTES,
  verifyWaitMinutes: RATE_LIMIT_RULE.VERIFY_FAILED_PER_IP_EMAIL.windowMinutes,
} as const;
