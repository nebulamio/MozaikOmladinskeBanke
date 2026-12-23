export const PASSWORD_MIN_LENGTH = 8;
/** bcrypt bez upozorenja odsiječe sve poslije 72 bajta, pa se duža lozinka odbija. */
export const PASSWORD_MAX_BYTES = 72;
export const PASSWORD_HASH_COST = 12;

/** Pravila lozinke; ista lista daje provjeru i oznake ispod polja. */
export const PASSWORD_RULE = {
  MIN_LENGTH: "min_length",
  UPPERCASE: "uppercase",
  LOWERCASE: "lowercase",
  DIGIT: "digit",
  SPECIAL: "special",
} as const;
export type PasswordRule = (typeof PASSWORD_RULE)[keyof typeof PASSWORD_RULE];

/** Unicode klase, da se računaju i č, ć, ž, š, đ. */
export const PASSWORD_RULE_PATTERN = {
  [PASSWORD_RULE.UPPERCASE]: /\p{Lu}/u,
  [PASSWORD_RULE.LOWERCASE]: /\p{Ll}/u,
  [PASSWORD_RULE.DIGIT]: /\p{Nd}/u,
  [PASSWORD_RULE.SPECIAL]: /[^\p{L}\p{Nd}]/u,
} as const satisfies Record<Exclude<PasswordRule, typeof PASSWORD_RULE.MIN_LENGTH>, RegExp>;
