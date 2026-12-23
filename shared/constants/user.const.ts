export const USER_STATUS = {
  ACTIVE: "active",
  SUSPENDED: "suspended",
} as const;
export type UserStatus = (typeof USER_STATUS)[keyof typeof USER_STATUS];

/** Stanje računa kako ga vidi admin: nepotvrđen email je zasebno stanje, a suspenzija ima prednost. */
export const ACCOUNT_STATE = {
  ACTIVE: "active",
  SUSPENDED: "suspended",
  UNVERIFIED: "unverified",
} as const;
export type AccountState = (typeof ACCOUNT_STATE)[keyof typeof ACCOUNT_STATE];

export const USER_NAME_MAX_LENGTH = 50;
/** Najveća dužina email adrese po RFC 5321. */
export const EMAIL_MAX_LENGTH = 254;
/** Najveća dužina domena po RFC 1035 (bez završne tačke). */
export const EMAIL_DOMAIN_MAX_LENGTH = 253;
export const CITY_MAX_LENGTH = 100;

export const GENDER = {
  FEMALE: "female",
  MALE: "male",
  OTHER: "other",
} as const;
export type Gender = (typeof GENDER)[keyof typeof GENDER];

export const SOCIAL_CATEGORY = {
  DISABILITY: "disability",
  ETHNIC_MINORITY: "ethnic_minority",
  RURAL_AREA: "rural_area",
  LOW_SOCIO_ECONOMIC: "low_socio_economic",
  /** Bira se samo sama, bez ostalih. */
  NONE: "none",
} as const;
export type SocialCategory = (typeof SOCIAL_CATEGORY)[keyof typeof SOCIAL_CATEGORY];

/** Isti broj piše u Politici privatnosti (tačka 10) i Uslovima korištenja; mijenja se samo zajedno s njima. */
export const REGISTRATION_MIN_AGE_YEARS = 16;
export const BIRTH_YEAR_MIN = 1920;

/** Međunarodni oblik (E.164): `+` i 8 do 15 cifara. Lokalni broj zajednička shema pretvara u `+387…`. */
export const PHONE_PATTERN = /^\+[1-9][0-9]{7,14}$/;
export const DEFAULT_PHONE_COUNTRY_CODE = "+387";
