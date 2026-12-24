import { SYSTEM_ADMIN_ACTION_KEYS, visibleScreens, withViewActions, type ActionKey } from "@shared/access/catalog";
import type { MyAccess, PackageOption } from "@shared/api/accessContract";
import type { CurrentUser } from "@shared/api/authContract";
import { SYSTEM_PACKAGE } from "@shared/constants/package.const";
import { db } from "../../db/client";
import { isSystemAdmin } from "../auth/user.repository";
import {
  ensureSystemPackage,
  findGrantedActions,
  findPackageOptions,
  syncActions,
} from "./access.repository";

/** System admin uvijek ima svoje ekrane i samo njih; svi ostali ono što im je dodijeljeno. */
async function findActions(userId: number): Promise<{ isAdmin: boolean; actions: readonly ActionKey[] }> {
  if (await isSystemAdmin(db, userId)) return { isAdmin: true, actions: SYSTEM_ADMIN_ACTION_KEYS };
  return { isAdmin: false, actions: withViewActions(await findGrantedActions(db, userId)) };
}

/**
 * Jedina funkcija odluke: ima li osoba bar jednu od navedenih akcija.
 * Čita bazu na svaki zahtjev, pa svaka izmjena pristupa važi odmah.
 */
export async function can(userId: number, anyOf: readonly ActionKey[]): Promise<boolean> {
  const { actions } = await findActions(userId);
  return anyOf.some((action) => actions.includes(action));
}

export async function getMyAccess({ id, email, firstName, lastName }: CurrentUser): Promise<MyAccess> {
  const { isAdmin, actions } = await findActions(id);
  return { user: { id, email, firstName, lastName }, isSystemAdmin: isAdmin, actions: [...actions], screens: visibleScreens(actions) };
}

export function listPackageOptions(): Promise<PackageOption[]> {
  return findPackageOptions(db);
}

/** Pri startu i u seedu: akcije iz koda i paketi koje pravi aplikacija. */
export async function syncAccessCatalog(): Promise<void> {
  await db.transaction(async (tx) => {
    await syncActions(tx);
    for (const systemKey of Object.values(SYSTEM_PACKAGE)) await ensureSystemPackage(tx, systemKey);
  });
}
