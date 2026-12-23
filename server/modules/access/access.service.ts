import { visibleScreens, withViewActions, type ActionKey } from "@shared/access/catalog";
import type { MyAccess, PackageOption } from "@shared/api/accessContract";
import type { CurrentUser } from "@shared/api/authContract";
import { SYSTEM_PACKAGE } from "@shared/constants/package.const";
import { db, type Transaction } from "../../db/client";
import {
  countActiveHolders,
  ensureSystemPackage,
  findEffectiveActions,
  findPackageOptions,
  grantAllActions,
  lockSystemAdminPackage,
  syncActions,
} from "./access.repository";
import { actionNotHeld, lastSystemAdmin, ownAccess } from "./accessErrors";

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

export function assertNotOwnAccess(actorId: number, userId: number): void {
  if (actorId === userId) throw ownAccess();
}

/**
 * Dodjeljuju se i oduzimaju samo akcije koje osoba i sama ima; inače bi neko s pravom dodjele
 * mogao, preko druge osobe, doći do bilo kojeg prava. `before` i `after` su cijela stanja.
 */
export async function assertMayChangeActions(
  tx: Transaction,
  actorId: number,
  before: readonly ActionKey[],
  after: readonly ActionKey[],
): Promise<void> {
  const changed = [
    ...after.filter((action) => !before.includes(action)),
    ...before.filter((action) => !after.includes(action)),
  ];
  if (changed.length === 0) return;
  const held = new Set(await findEffectiveActions(tx, actorId));
  if (changed.some((action) => !held.has(action))) throw actionNotHeld();
}

/**
 * Poziva se poslije izmjene, u istoj transakciji. Zaključan paket reda istovremene izmjene,
 * pa dva admina ne mogu u isto vrijeme ukloniti jedan drugog.
 */
export async function assertSystemAdminRemains(tx: Transaction): Promise<void> {
  const packageId = await lockSystemAdminPackage(tx);
  if ((await countActiveHolders(tx, packageId)) === 0) throw lastSystemAdmin();
}

/** Pri startu i u seedu: akcije iz koda, sistemski paketi i sve akcije za „System admin“. */
export async function syncAccessCatalog(): Promise<void> {
  await db.transaction(async (tx) => {
    await syncActions(tx);
    for (const systemKey of Object.values(SYSTEM_PACKAGE)) await ensureSystemPackage(tx, systemKey);
    await grantAllActions(tx, await lockSystemAdminPackage(tx));
  });
}
