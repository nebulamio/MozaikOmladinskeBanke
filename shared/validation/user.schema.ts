import { z } from "zod";
import { ACCOUNT_STATE, GENDER, USER_SORT } from "../constants/user.const";
import { emailField, newPasswordField, personalDataShape, personNameShape } from "./auth.schema";
import { dateParam, listQuerySchema, optionalParam } from "./list.schema";

export const userListQuerySchema = listQuerySchema.extend({
  state: optionalParam(z.enum(ACCOUNT_STATE)),
  gender: optionalParam(z.enum(GENDER)),
  bornFrom: dateParam,
  bornTo: dateParam,
  registeredFrom: dateParam,
  registeredTo: dateParam,
  sort: optionalParam(z.enum(USER_SORT)),
});
export type UserListQuery = z.infer<typeof userListQuerySchema>;

/** Historija pristupa jedne osobe nema filtere. */
export const accessHistoryQuerySchema = listQuerySchema.omit({ q: true });
export type AccessHistoryQuery = z.infer<typeof accessHistoryQuerySchema>;

/**
 * Račun koji pravi system admin: email je odmah potvrđen, a privremenu lozinku admin sam prenosi osobi.
 * Lične podatke iz registracije takav račun nema, kao ni u starom sistemu.
 */
export const createUserSchema = z.object({
  ...personNameShape,
  email: emailField,
  password: newPasswordField,
});
export type CreateUserInput = z.infer<typeof createUserSchema>;

const personalDataSchema = z.object(personalDataShape);

/** `personal` je `null` samo za račun bez ličnih podataka; server odbija zahtjev koji se ne slaže s računom. */
export const updateUserSchema = z.object({
  ...personNameShape,
  email: emailField,
  personal: personalDataSchema.nullable(),
});
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
