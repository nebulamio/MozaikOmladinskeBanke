import type { ActionKey } from "@shared/access/catalog";
import { SYSTEM_PACKAGE } from "@shared/constants/package.const";
import type { DbExecutor, Transaction } from "../../db/client";
import type { AppError } from "../../errors/AppError";
import {
  countActiveHolders,
  findActionsOfPackages,
  findEffectiveActions,
  findPackageIdsOf,
  hasSystemAdminPackage,
  lockPackages,
  lockSystemAdminPackage,
  type LockedPackage,
} from "./access.repository";
import {
  actionNotHeld,
  lastSystemAdmin,
  ownAccess,
  ownAccount,
  packageNotFound,
  packageSystemLocked,
  packageUnknown,
  systemAdminOnly,
} from "./accessErrors";

/*
 * Pravila za izmjene pristupa, jednaka za sve module. Svaka funkcija se zove u transakciji izmjene.
 * Redoslijed zaključavanja je uvijek osoba, pa paketi; stanje „prije“ se čita tek poslije
 * zaključavanja, a upisuje se samo razlika.
 */

async function assertHoldsAll(tx: Transaction, actorId: number, actions: readonly ActionKey[]): Promise<void> {
  if (actions.length === 0) return;
  const held = new Set(await findEffectiveActions(tx, actorId));
  if (actions.some((action) => !held.has(action))) throw actionNotHeld();
}

/** „System admin“ sam dobija svaku novu akciju, pa ga ne pokriva poređenje akcija. */
async function assertIsSystemAdmin(tx: Transaction, actorId: number): Promise<void> {
  if (!(await hasSystemAdminPackage(tx, actorId))) throw systemAdminOnly();
}

/** Prije čitanja i upisa: vlastiti pristup se ne mijenja. */
export function assertNotOwnAccess(actorId: number, userId: number): void {
  if (actorId === userId) throw ownAccess();
}

/**
 * Dodjela i oduzimanje, poslije `lockAccount` nad osobom. Poredi se svaki dodani i uklonjeni paket
 * i svaka dodana i uklonjena akcija, a ne efektivno stanje: paket čije akcije osoba već ima je i dalje izmjena.
 */
export async function assertMayChangeUserAccess(
  tx: Transaction,
  actorId: number,
  changed: { packageIds: readonly number[]; actions: readonly ActionKey[] },
): Promise<void> {
  const locked = await lockPackages(tx, changed.packageIds);
  const isAssignable = locked.every(({ systemKey }) => systemKey !== SYSTEM_PACKAGE.USER_ZONE);
  if (locked.length !== new Set(changed.packageIds).size || !isAssignable) throw packageUnknown();
  if (locked.some(({ systemKey }) => systemKey === SYSTEM_PACKAGE.SYSTEM_ADMIN)) await assertIsSystemAdmin(tx, actorId);
  await assertHoldsAll(tx, actorId, [...changed.actions, ...(await findActionsOfPackages(tx, changed.packageIds))]);
}

/** Isto pravilo kao `assertMayChangeUserAccess`, za prikaz: koje pakete osoba smije dodijeliti ili oduzeti. */
export async function createAssignCheck(
  executor: DbExecutor,
  actorId: number,
): Promise<(target: Pick<LockedPackage, "systemKey"> & { actions: readonly ActionKey[] }) => boolean> {
  const [held, isSystemAdmin] = await Promise.all([
    findEffectiveActions(executor, actorId),
    hasSystemAdminPackage(executor, actorId),
  ]);
  return ({ systemKey, actions }) =>
    systemKey === SYSTEM_PACKAGE.SYSTEM_ADMIN ? isSystemAdmin : actions.every((action) => held.includes(action));
}

type PackageRef = Pick<LockedPackage, "id" | "systemKey">;

/**
 * Zašto osoba ne smije mijenjati paket, ili `null` ako smije. Paket koji ima ne mijenja ni ona sama;
 * „Korisničku zonu“ imaju svi, pa je mijenja samo system admin.
 */
export async function createPackageGuard(
  executor: DbExecutor,
  actorId: number,
): Promise<(target: PackageRef) => AppError | null> {
  const ownPackageIds = await findPackageIdsOf(executor, actorId);
  const isSystemAdmin = await hasSystemAdminPackage(executor, actorId);
  return ({ id, systemKey }) => {
    if (systemKey === SYSTEM_PACKAGE.SYSTEM_ADMIN) return packageSystemLocked();
    if (systemKey === SYSTEM_PACKAGE.USER_ZONE && !isSystemAdmin) return systemAdminOnly();
    return ownPackageIds.includes(id) ? ownAccess() : null;
  };
}

/** Zaključava paket za izmjenu ili brisanje; poslije toga modul čita njegove akcije. */
export async function lockPackageForChange(tx: Transaction, actorId: number, packageId: number): Promise<LockedPackage> {
  const [found] = await lockPackages(tx, [packageId]);
  if (!found) throw packageNotFound();
  const refusal = (await createPackageGuard(tx, actorId))(found);
  if (refusal) throw refusal;
  return found;
}

/** Akcije koje se dodaju u paket ili uklanjaju iz njega. */
export function assertMayChangePackageActions(
  tx: Transaction,
  actorId: number,
  changedActions: readonly ActionKey[],
): Promise<void> {
  return assertHoldsAll(tx, actorId, changedActions);
}

/** Suspenzija i aktivacija, poslije `lockAccount` nad osobom: ni vlastiti račun ni system admin preko slabijeg prava. */
export async function assertMayChangeAccountStatus(tx: Transaction, actorId: number, userId: number): Promise<void> {
  if (actorId === userId) throw ownAccount();
  if (await hasSystemAdminPackage(tx, userId)) await assertIsSystemAdmin(tx, actorId);
}

/**
 * Poziva se poslije oduzimanja paketa „System admin“ i poslije suspenzije, u istoj transakciji.
 * Zaključan paket reda istovremene izmjene, pa dva admina ne mogu u isto vrijeme ukloniti jedan drugog.
 */
export async function assertSystemAdminRemains(tx: Transaction): Promise<void> {
  const packageId = await lockSystemAdminPackage(tx);
  if ((await countActiveHolders(tx, packageId)) === 0) throw lastSystemAdmin();
}
