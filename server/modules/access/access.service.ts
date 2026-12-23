import { visibleScreens, withViewActions, type ActionKey } from "@shared/access/catalog";
import type { MyAccess, PackageOption } from "@shared/api/accessContract";
import type { CurrentUser } from "@shared/api/authContract";
import { SYSTEM_PACKAGE } from "@shared/constants/package.const";
import { db } from "../../db/client";
import {
  ensureSystemPackage,
  findEffectiveActions,
  findPackageOptions,
  grantAllActions,
  lockSystemAdminPackage,
  syncActions,
} from "./access.repository";

/**
 * Jedina funkcija odluke: ima li osoba bar jednu od navedenih akcija.
 * Čita bazu na svaki zahtjev, pa svaka izmjena pristupa važi odmah.
 */
export async function can(userId: number, anyOf: readonly ActionKey[]): Promise<boolean> {
  const held = withViewActions(await findEffectiveActions(db, userId));
  return anyOf.some((action) => held.includes(action));
}

export async function getMyAccess(user: CurrentUser): Promise<MyAccess> {
  const actions = withViewActions(await findEffectiveActions(db, user.id));
  return { user, actions, screens: visibleScreens(actions) };
}

export function listPackageOptions(): Promise<PackageOption[]> {
  return findPackageOptions(db);
}

/** Pri startu i u seedu: akcije iz koda, sistemski paketi i sve akcije za „System admin“. */
export async function syncAccessCatalog(): Promise<void> {
  await db.transaction(async (tx) => {
    await syncActions(tx);
    for (const systemKey of Object.values(SYSTEM_PACKAGE)) await ensureSystemPackage(tx, systemKey);
    await grantAllActions(tx, await lockSystemAdminPackage(tx));
  });
}
