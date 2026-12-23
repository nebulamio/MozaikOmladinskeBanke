import { syncNewContact } from "../../brevo/contactSync";
import { db } from "../../db/client";
import { runInBackground } from "../../lib/background";
import { findContact } from "./user.repository";

/**
 * Tek poslije potvrde emaila: inače bi neko tuđim emailom prepisao podatke
 * postojećeg Brevo kontakta (npr. broj telefona).
 */
export function syncVerifiedContact(userId: number): void {
  runInBackground("Brevo contact", async () => {
    const contact = await findContact(db, userId);
    if (contact) await syncNewContact(contact);
  });
}
