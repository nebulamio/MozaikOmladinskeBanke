import type { DefaultValues } from "react-hook-form";
import type { z } from "zod";
import type { registerSchema } from "@shared/validation/auth.schema";

/** Unos prije provjere, kako ga drži forma. */
export type RegisterFormInput = z.input<typeof registerSchema>;

/** Polja koja dijele registracija i dopuna podataka; forma oko `PersonalFields` i `TermsField` ih mora imati. */
export type PersonalFormInput = Pick<RegisterFormInput, "phone" | "city" | "birthDate" | "gender" | "socialCategories">;
export type TermsFormInput = Pick<RegisterFormInput, "termsAccepted">;

export const REGISTER_DEFAULT_VALUES: DefaultValues<RegisterFormInput> = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  passwordConfirmation: "",
  phone: "",
  city: "",
  birthDate: "",
  gender: undefined,
  socialCategories: [],
  termsAccepted: undefined,
};
