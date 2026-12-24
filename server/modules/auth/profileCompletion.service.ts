import type { CurrentUser } from "@shared/api/authContract";
import type { CompleteProfileInput } from "@shared/validation/auth.schema";
import { db } from "../../db/client";
import { notAuthenticated, profileAlreadyComplete } from "./authErrors";
import { toCurrentUser } from "./currentUser";
import { confirmAccount, hasProfile, insertProfile, lockAccount } from "./user.repository";
import { syncVerifiedContact } from "./verifiedContact";

/**
 * Račun koji je uvezen ili ga je napravio system admin nema lične podatke. Osoba ih upisuje sama,
 * po pravilima registracije, potvrđuje ime i prihvata uslove; tek tada joj se otvara aplikacija.
 */
export async function completeProfile(userId: number, input: CompleteProfileInput): Promise<CurrentUser> {
  const { firstName, lastName, termsAccepted: _accepted, ...profile } = input;
  const user = await db.transaction(async (tx) => {
    const account = await lockAccount(tx, userId);
    if (!account) throw notAuthenticated();
    // Zahtjev koji je čekao zaključan račun vidi stanje od prije čekanja, pa se profil čita ponovo, novim upitom.
    if (!account.mustCompleteProfile || (await hasProfile(tx, userId))) throw profileAlreadyComplete();
    await confirmAccount(tx, userId, { firstName, lastName });
    await insertProfile(tx, userId, { ...profile, createdBy: userId, updatedBy: userId });
    return { ...toCurrentUser(account), firstName, lastName, mustCompleteProfile: false };
  });
  // Prijavljena osoba ima potvrđen email, pa tek sada postaje Brevo kontakt.
  syncVerifiedContact(userId);
  return user;
}
