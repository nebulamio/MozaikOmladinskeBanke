import type { OwnProfile } from "@shared/api/accountContract";
import type { UpdateProfileInput } from "@shared/validation/account.schema";
import { db } from "../../db/client";
import { notAuthenticated } from "../auth/authErrors";
import { syncVerifiedContact } from "../auth/verifiedContact";
import { findOwnProfile, hasPersonalData, updateName, updatePersonalData } from "./account.repository";
import { personalDataMismatch } from "./accountErrors";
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
    if (personal) {
      if (!(await updatePersonalData(tx, userId, personal))) throw personalDataMismatch();
    } else if (await hasPersonalData(tx, userId)) {
      throw personalDataMismatch();
    }
    await updateName(tx, userId, name);
  });
  // Kao stari sistem: izmjena profila osvježava kontakt u Brevu.
  syncVerifiedContact(userId);
}
