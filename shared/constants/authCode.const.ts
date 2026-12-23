export const AUTH_CODE_PURPOSE = {
  EMAIL_VERIFICATION: "email_verification",
  PASSWORD_RESET: "password_reset",
  /** Link za novu lozinku koji osobi šalje system admin; umjesto koda nosi dug nasumičan token. */
  PASSWORD_RESET_LINK: "password_reset_link",
} as const;
export type AuthCodePurpose = (typeof AUTH_CODE_PURPOSE)[keyof typeof AUTH_CODE_PURPOSE];
/** Kod koji osoba prepisuje iz emaila. */
export type TypedCodePurpose = Exclude<AuthCodePurpose, typeof AUTH_CODE_PURPOSE.PASSWORD_RESET_LINK>;

export const AUTH_CODE_TTL_MINUTES = 15;
/** Link važi 24 sata, kao u starom sistemu. */
export const PASSWORD_RESET_LINK_TTL_HOURS = 24;
/** 256 nasumičnih bita: ne može se pogoditi, pa se pogrešni pokušaji ne broje. */
export const PASSWORD_RESET_LINK_TOKEN_BYTES = 32;
/** Dužina nasumičnog dijela u base64url zapisu, bez dopune. */
const PASSWORD_RESET_LINK_SECRET_LENGTH = Math.ceil((PASSWORD_RESET_LINK_TOKEN_BYTES * 4) / 3);
/** Token u linku: ID osobe i nasumični dio. */
export const PASSWORD_RESET_LINK_TOKEN_PATTERN = new RegExp(
  `^([1-9][0-9]{0,9})\\.([A-Za-z0-9_-]{${PASSWORD_RESET_LINK_SECRET_LENGTH}})$`,
);

/**
 * Broj cifara. Kod za novu lozinku je duži: novi se može tražiti više puta na sat,
 * pa bi se šestocifreni upornim pogađanjem mogao pogoditi (docs/plan/02-korak-2-racun.md, dio 5).
 */
export const AUTH_CODE_LENGTH = {
  [AUTH_CODE_PURPOSE.EMAIL_VERIFICATION]: 6,
  [AUTH_CODE_PURPOSE.PASSWORD_RESET]: 8,
} as const satisfies Record<TypedCodePurpose, number>;

/**
 * Poslije ovoliko pogrešnih unosa kod se poništava.
 * Kod nove lozinke granica je viša: s manjom bi neko ko zna tuđi email mogao blokirati tuđi reset.
 */
export const AUTH_CODE_MAX_FAILED_ATTEMPTS = {
  [AUTH_CODE_PURPOSE.EMAIL_VERIFICATION]: 5,
  [AUTH_CODE_PURPOSE.PASSWORD_RESET]: 20,
} as const satisfies Record<TypedCodePurpose, number>;
