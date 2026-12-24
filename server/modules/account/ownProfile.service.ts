import type { OwnProfile } from "@shared/api/accountContract";
import type { UpdateProfileInput } from "@shared/validation/account.schema";
import { db } from "../../db/client";
import { notAuthenticated } from "../auth/authErrors";
import { hasProfile } from "../auth/user.repository";
import { syncVerifiedContact } from "../auth/verifiedContact";
import { updateAccountData, updatePersonalData } from "../users/users.repository";
import { personalDataMismatch } from "../users/usersErrors";
import { findOwnProfile } from "./account.repository";
import { lockActiveAccount } from "./activeAccount";

export async function getOwnProfile(userId: number): Promise<OwnProfile> {
  const profile = await findOwnProfile(db, userId);
  if (!profile) throw notAuthenticated();
  return profile;
}

/** Račun bez ličnih podataka (system admin) mijenja samo ime; ostali uvijek šalju i lične podatke. */
export async function updateOwnProfile(userId: number, { personal, ...name }: UpdateProfileInput): Promise<void> {
  await db.transaction(async (tx) => {
    await lockActiveAccount(tx, userId);
    if ((personal !== null) !== (await hasProfile(tx, userId))) throw personalDataMismatch();
    if (personal) await updatePersonalData(tx, userId, { ...personal, updatedBy: userId });
    await updateAccountData(tx, userId, { ...name, updatedBy: userId });
  });
  // Kao stari sistem: izmjena profila osvježava kontakt u Brevu.
  syncVerifiedContact(userId);
}
