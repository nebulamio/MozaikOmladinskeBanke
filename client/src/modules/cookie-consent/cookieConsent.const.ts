/** Vrste kolačića o kojima osoba odlučuje; nužni su uvijek uključeni. */
export const CONSENT_CATEGORY = {
  ANALYTICS: "analytics",
  MARKETING: "marketing",
  PREFERENCES: "preferences",
} as const;

export type ConsentCategory = (typeof CONSENT_CATEGORY)[keyof typeof CONSENT_CATEGORY];
export type ConsentChoice = Record<ConsentCategory, boolean>;

export const CONSENT_CATEGORIES = Object.values(CONSENT_CATEGORY);

export const ALL_GRANTED: ConsentChoice = { analytics: true, marketing: true, preferences: true };
export const ALL_DENIED: ConsentChoice = { analytics: false, marketing: false, preferences: false };

/** Ime i trajanje navodi i Politika privatnosti, dio 11. */
export const CONSENT_COOKIE_NAME = "mozaik_consent";
export const CONSENT_COOKIE_MAX_AGE_DAYS = 180;
/** Kanal kojim tab javlja izbor ostalim otvorenim tabovima. */
export const CONSENT_CHANNEL_NAME = "mozaik_consent";
/** Povećanje verzije poništava sve zapamćene izbore, pa se obavještenje ponovo otvara. */
export const CONSENT_VERSION = 1;

/** Kolačići koje postavljaju vanjski alati; prefiks pokriva i imena s ID-em, npr. `_ga_<ID>`. */
export const TOOL_COOKIE_PREFIXES = {
  [CONSENT_CATEGORY.ANALYTICS]: ["_ga", "_gid", "_gat", "_clck", "_clsk"],
  [CONSENT_CATEGORY.MARKETING]: ["_gcl_", "_fbp", "_fbc", "__kla_id"],
  [CONSENT_CATEGORY.PREFERENCES]: [],
} as const satisfies Record<ConsentCategory, readonly string[]>;
