import { z } from "zod";
import { AUTH_CODE_LENGTH, AUTH_CODE_PURPOSE, type AuthCodePurpose } from "../constants/authCode.const";
import { ErrorKey, type ErrorKeyValue } from "../constants/errorKeys.const";
import {
  CITY_MAX_LENGTH,
  EMAIL_MAX_LENGTH,
  GENDER,
  PHONE_PATTERN,
  SOCIAL_CATEGORY,
  USER_NAME_MAX_LENGTH,
} from "../constants/user.const";
import { isBirthDateInRange, isOldEnough } from "./birthDate";
import { isPasswordStrong, isPasswordTooLong } from "./password";
import { normalizePhone } from "./phone";

// Jedan izvor pravila za formu na FE i za server. Svaka poruka je ErrorKey.
// `abort` se ne koristi: greška s njim bi preskočila provjeru jednakih lozinki.
// Shema zato za jedno polje može vratiti više grešaka; server i forma prikazuju prvu.
const KEY = ErrorKey.VALIDATION;

/** Nevidljivi znakovi ne smiju proći kao ime, a Postgres odbija NUL u tekstu. */
function cleanText(value: string): string {
  return value.replace(/\p{Cf}/gu, "").replace(/\p{Cc}/gu, " ").trim();
}

function requiredText(required: ErrorKeyValue, tooLong: ErrorKeyValue, maxLength: number) {
  return z.string({ error: required }).overwrite(cleanText).min(1, { error: required }).max(maxLength, { error: tooLong });
}

const emailField = z
  .string({ error: KEY.EMAIL_REQUIRED })
  .trim()
  .toLowerCase()
  .min(1, { error: KEY.EMAIL_REQUIRED })
  .pipe(z.email({ error: KEY.EMAIL_INVALID }).max(EMAIL_MAX_LENGTH, { error: KEY.EMAIL_INVALID }));

const newPasswordField = z
  .string({ error: KEY.PASSWORD_REQUIRED })
  .min(1, { error: KEY.PASSWORD_REQUIRED })
  .refine((password) => !isPasswordTooLong(password), { error: KEY.PASSWORD_TOO_LONG })
  .refine(isPasswordStrong, { error: KEY.PASSWORD_TOO_WEAK });

const passwordConfirmationField = z
  .string({ error: KEY.PASSWORD_CONFIRMATION_REQUIRED })
  .min(1, { error: KEY.PASSWORD_CONFIRMATION_REQUIRED });

const phoneField = z
  .string({ error: KEY.PHONE_REQUIRED })
  .overwrite(normalizePhone)
  .min(1, { error: KEY.PHONE_REQUIRED })
  .regex(PHONE_PATTERN, { error: KEY.PHONE_INVALID });

const birthDateField = z
  .string({ error: KEY.BIRTH_DATE_REQUIRED })
  .min(1, { error: KEY.BIRTH_DATE_REQUIRED })
  .pipe(
    z.iso
      .date({ error: KEY.BIRTH_DATE_INVALID })
      .refine(isBirthDateInRange, { error: KEY.BIRTH_DATE_INVALID })
      .refine((value) => isOldEnough(value), { error: KEY.AGE_BELOW_MINIMUM }),
  );

const socialCategoriesField = z
  .array(z.enum(SOCIAL_CATEGORY, { error: KEY.SOCIAL_CATEGORY_REQUIRED }), { error: KEY.SOCIAL_CATEGORY_REQUIRED })
  .overwrite((categories) => [...new Set(categories)])
  .min(1, { error: KEY.SOCIAL_CATEGORY_REQUIRED })
  .refine((categories) => categories.length === 1 || !categories.includes(SOCIAL_CATEGORY.NONE), {
    error: KEY.SOCIAL_CATEGORY_NONE_EXCLUSIVE,
  });

function codeField(purpose: AuthCodePurpose) {
  return z
    .string({ error: KEY.CODE_INCOMPLETE })
    .trim()
    .regex(new RegExp(`^[0-9]{${AUTH_CODE_LENGTH[purpose]}}$`), { error: KEY.CODE_INCOMPLETE });
}

const passwordPairShape = {
  password: newPasswordField,
  passwordConfirmation: passwordConfirmationField,
};

const passwordPairSchema = z.object({ password: z.string(), passwordConfirmation: z.string().min(1) });

/** Nejednake lozinke se javljaju i kad druga polja imaju grešku, da forma pokaže sve odjednom. */
const passwordsMatch = {
  check: (data: z.infer<typeof passwordPairSchema>) => data.password === data.passwordConfirmation,
  params: {
    error: KEY.PASSWORDS_DO_NOT_MATCH,
    path: ["passwordConfirmation"],
    when: (payload: { value: unknown }) => passwordPairSchema.safeParse(payload.value).success,
  },
};

export const registerSchema = z
  .object({
    firstName: requiredText(KEY.FIRST_NAME_REQUIRED, KEY.NAME_TOO_LONG, USER_NAME_MAX_LENGTH),
    lastName: requiredText(KEY.LAST_NAME_REQUIRED, KEY.NAME_TOO_LONG, USER_NAME_MAX_LENGTH),
    email: emailField,
    ...passwordPairShape,
    phone: phoneField,
    city: requiredText(KEY.CITY_REQUIRED, KEY.CITY_TOO_LONG, CITY_MAX_LENGTH),
    birthDate: birthDateField,
    gender: z.enum(GENDER, { error: KEY.GENDER_REQUIRED }),
    socialCategories: socialCategoriesField,
    termsAccepted: z.literal(true, { error: KEY.TERMS_REQUIRED }),
  })
  .refine(passwordsMatch.check, passwordsMatch.params);
export type RegisterInput = z.infer<typeof registerSchema>;

/** Lozinka kakvu je osoba već postavila: pravila važe pri postavljanju, ovdje samo da je upisana. */
const currentPasswordField = z
  .string({ error: KEY.PASSWORD_REQUIRED })
  .min(1, { error: KEY.PASSWORD_REQUIRED });

export const loginSchema = z.object({
  email: emailField,
  password: currentPasswordField,
});
export type LoginInput = z.infer<typeof loginSchema>;

export const verifyEmailSchema = z.object({
  email: emailField,
  password: currentPasswordField,
  code: codeField(AUTH_CODE_PURPOSE.EMAIL_VERIFICATION),
});
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;

/** Novi kod za potvrdu i zaboravljena lozinka traže samo email. */
export const emailOnlySchema = z.object({ email: emailField });
export type EmailOnlyInput = z.infer<typeof emailOnlySchema>;

export const resetPasswordSchema = z
  .object({
    email: emailField,
    code: codeField(AUTH_CODE_PURPOSE.PASSWORD_RESET),
    ...passwordPairShape,
  })
  .refine(passwordsMatch.check, passwordsMatch.params);
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

/** Ista pravila za račun koji pravi seed. */
export const accountCredentialsSchema = z.object({ email: emailField, password: newPasswordField });
