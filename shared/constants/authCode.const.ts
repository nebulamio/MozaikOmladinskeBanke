export const AUTH_CODE_PURPOSE = {
  EMAIL_VERIFICATION: "email_verification",
  PASSWORD_RESET: "password_reset",
} as const;
export type AuthCodePurpose = (typeof AUTH_CODE_PURPOSE)[keyof typeof AUTH_CODE_PURPOSE];

export const AUTH_CODE_TTL_MINUTES = 15;

/**
 * Broj cifara. Kod za novu lozinku je duži: novi se može tražiti više puta na sat,
 * pa bi se šestocifreni upornim pogađanjem mogao pogoditi (docs/plan/02-korak-2-racun.md, dio 5).
 */
export const AUTH_CODE_LENGTH = {
  [AUTH_CODE_PURPOSE.EMAIL_VERIFICATION]: 6,
  [AUTH_CODE_PURPOSE.PASSWORD_RESET]: 8,
} as const satisfies Record<AuthCodePurpose, number>;

/**
 * Poslije ovoliko pogrešnih unosa kod se poništava.
 * Kod nove lozinke granica je viša: s manjom bi neko ko zna tuđi email mogao blokirati tuđi reset.
 */
export const AUTH_CODE_MAX_FAILED_ATTEMPTS = {
  [AUTH_CODE_PURPOSE.EMAIL_VERIFICATION]: 5,
  [AUTH_CODE_PURPOSE.PASSWORD_RESET]: 20,
} as const satisfies Record<AuthCodePurpose, number>;
