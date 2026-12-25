import { z } from "zod";
import {
  currentPasswordField,
  passwordPairShape,
  passwordsMatch,
  personalDataShape,
  personNameShape,
} from "./auth.schema";

const personalDataSchema = z.object(personalDataShape);
/** Lični podaci iz registracije koje osoba sama mijenja; `birthDate` je `YYYY-MM-DD`. */
export type PersonalData = z.infer<typeof personalDataSchema>;

/** `personal` je `null` samo za račun koji nema lične podatke; server odbija zahtjev koji se ne slaže s računom. */
export const updateProfileSchema = z.object({
  ...personNameShape,
  personal: personalDataSchema.nullable(),
});
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

/** Koje obavijesti osoba prima: u aplikaciji (zvono) i na email. */
export const notificationPreferencesSchema = z.object({
  notifInApp: z.boolean(),
  notifEmail: z.boolean(),
});
export type NotificationPreferences = z.infer<typeof notificationPreferencesSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: currentPasswordField,
    ...passwordPairShape,
  })
  .refine(passwordsMatch.check, passwordsMatch.params);
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

/** Deaktivacija se potvrđuje lozinkom, da je ne pokrene neko za ostavljenim prijavljenim uređajem. */
export const confirmPasswordSchema = z.object({ password: currentPasswordField });
export type ConfirmPasswordInput = z.infer<typeof confirmPasswordSchema>;
