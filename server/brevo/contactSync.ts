import type { RegisterInput } from "@shared/validation/auth.schema";
import { env } from "../config/env";
import { deleteBrevoContact, postToBrevo } from "./brevoClient";

type BrevoContact = Pick<
  RegisterInput,
  "email" | "firstName" | "lastName" | "phone" | "city" | "birthDate" | "gender"
>;

/**
 * Upisuje osobu u Brevo kontakte ili osvježava postojeći kontakt (kao stari sistem: poslije potvrde emaila
 * i poslije izmjene profila). Radi samo kad je lista podešena, da probni računi iz razvoja ne završe
 * u stvarnim kontaktima. Pripadnost grupama se ne šalje.
 */
export async function syncContact(contact: BrevoContact): Promise<void> {
  if (env.BREVO_API_KEY === undefined || env.BREVO_CONTACT_LIST_ID === undefined) return;
  await postToBrevo(env.BREVO_API_KEY, "/contacts", {
    email: contact.email,
    listIds: [env.BREVO_CONTACT_LIST_ID],
    updateEnabled: true,
    attributes: {
      FIRSTNAME: contact.firstName,
      LASTNAME: contact.lastName,
      SMS: contact.phone,
      WHATSAPP: contact.phone,
      CITY: contact.city,
      GENDER: contact.gender,
      BIRTH_YEAR: new Date(contact.birthDate).getUTCFullYear(),
    },
  });
}

/** Poslije brisanja računa (kao stari sistem). Radi pod istim uslovom kao upis, da probni račun ne obriše stvaran kontakt. */
export async function removeContact(email: string): Promise<void> {
  if (env.BREVO_API_KEY === undefined || env.BREVO_CONTACT_LIST_ID === undefined) return;
  await deleteBrevoContact(env.BREVO_API_KEY, email);
}
