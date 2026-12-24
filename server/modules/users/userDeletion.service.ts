import { ACCESS_AUDIT_TYPE } from "@shared/constants/accessAudit.const";
import { anonymiseUserActivity } from "../../audit-log/activityLog.repository";
import { anonymiseUserSecurityEvents } from "../../audit-log/securityEvent.repository";
import { removeContact } from "../../brevo/contactSync";
import { db, type Transaction } from "../../db/client";
import { runInBackground } from "../../lib/background";
import { anonymiseUserEmails } from "../../notifications/notifications.repository";
import { insertAccessAudit } from "../access/accessAudit.repository";
import { removeAllGrants } from "../access/access.repository";
import { assertNotOwnAccount } from "../access/accessRules.service";
import { deleteUserAuthCodes } from "../auth/authCode.repository";
import { deleteUserSessions } from "../auth/session.repository";
import { anonymiseAccount, lockAccount, type Account } from "../auth/user.repository";
import { anonymiseUserTickets } from "../support/support.repository";
import { releaseUserTickets } from "../support/ticketChange.repository";
import { userNotFound } from "./usersErrors";

/**
 * Sve što nosi podatke osobe, na jednom mjestu: modul koji doda tabelu s ličnim podacima
 * ovdje dodaje svoj korak. Red računa ostaje, pa zapisi koji na njega pokazuju ostaju povezani.
 */
async function anonymiseUser(tx: Transaction, actorId: number, { id: userId, email }: Account): Promise<void> {
  await deleteUserSessions(tx, userId);
  await deleteUserAuthCodes(tx, userId);
  // Obrisan račun ne smije ostati ni u jednom paketu, timu ni banci; šta je imao ostaje u historiji.
  const removedAccess = await removeAllGrants(tx, userId);
  await anonymiseUserActivity(tx, userId);
  await anonymiseUserSecurityEvents(tx, userId, email);
  await anonymiseUserEmails(tx, userId);
  await anonymiseUserTickets(tx, userId, email);
  await releaseUserTickets(tx, userId, actorId);
  await anonymiseAccount(tx, userId, actorId);
  await insertAccessAudit(tx, { type: ACCESS_AUDIT_TYPE.USER_DELETED, actorId, userId, details: { removedAccess } });
}

/**
 * Brisanje se ne može poništiti. System admin je jedini s ovim pravom, a vlastiti račun ne može obrisati,
 * pa račun system admina ovako ne može nestati (baza to i sama odbija).
 */
export async function deleteUser(actorId: number, userId: number): Promise<void> {
  const deleted = await db.transaction(async (tx) => {
    const account = await lockAccount(tx, userId);
    if (!account) throw userNotFound();
    assertNotOwnAccount(actorId, userId);
    await anonymiseUser(tx, actorId, account);
    return account;
  });
  // Nepotvrđen račun nije ni upisan u Brevo; njegov email može biti tuđi, pa se taj kontakt ne dira.
  if (deleted.emailVerifiedAt === null) return;
  // Poslije transakcije: Brevo nije dio baze, a neuspjeh se samo loguje (kao u starom sistemu).
  runInBackground("Brevo contact removal", () => removeContact(deleted.email));
}
