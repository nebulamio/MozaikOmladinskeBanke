import type { DefaultValues } from "react-hook-form";
import type { z } from "zod";
import type { registerSchema } from "@shared/validation/auth.schema";

/** Unos prije provjere, kako ga drži forma. */
export type RegisterFormInput = z.input<typeof registerSchema>;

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
