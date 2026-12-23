import { SYSTEM_PACKAGE } from "@shared/constants/package.const";
import type { Transaction } from "../../db/client";
import {
  countActiveHolders,
  hasSystemAdminPackage,
  lockPackages,
  lockSystemAdminPackage,
  type LockedPackage,
} from "./access.repository";
import {
  lastSystemAdmin,
  ownAccess,
  ownAccount,
  packageNotFound,
  packageSystemLocked,
  packageUnknown,
  systemAdminOnly,
} from "./accessErrors";

/*
 * Pravila za izmjene pristupa, jednaka za sve module. Pakete i pristup osoba mijenja samo system admin:
 * te akcije su u katalogu označene s `isSystemAdminOnly`, a rute ih izjavljuju.
 * Redoslijed zaključavanja je uvijek osoba, pa paket „System admin“, pa ostali paketi; stanje „prije“ se čita tek poslije
 * zaključavanja, a upisuje se samo razlika.
 */

/** Prije čitanja i upisa: vlastiti pristup se ne mijenja. */
export function assertNotOwnAccess(actorId: number, userId: number): void {
  if (actorId === userId) throw ownAccess();
}

/**
 * Na početku svake izmjene paketa i pristupa. Ruta je pravo provjerila prije transakcije, a u međuvremenu je
 * moglo biti oduzeto; zaključan paket reda ovu izmjenu iza tog oduzimanja.
 */
export async function assertStillSystemAdmin(tx: Transaction, actorId: number): Promise<void> {
  await lockSystemAdminPackage(tx);
  if (!(await hasSystemAdminPackage(tx, actorId))) throw systemAdminOnly();
}

/** Zaključava pakete koji se dodjeljuju ili oduzimaju, poslije `lockAccount` nad osobom. */
export async function lockAssignablePackages(tx: Transaction, packageIds: readonly number[]): Promise<void> {
  const locked = await lockPackages(tx, packageIds);
  const isAssignable = locked.every(({ systemKey }) => systemKey !== SYSTEM_PACKAGE.USER_ZONE);
  if (locked.length !== new Set(packageIds).size || !isAssignable) throw packageUnknown();
}

/** Zaključava paket za izmjenu ili brisanje; poslije toga modul čita njegove akcije. „System admin“ se ne mijenja. */
export async function lockPackageForChange(tx: Transaction, packageId: number): Promise<LockedPackage> {
  const [found] = await lockPackages(tx, [packageId]);
  if (!found) throw packageNotFound();
  if (found.systemKey === SYSTEM_PACKAGE.SYSTEM_ADMIN) throw packageSystemLocked();
  return found;
}

/** Suspenzija i aktivacija, poslije `lockAccount` nad osobom: ni vlastiti račun ni system admin preko slabijeg prava. */
export async function assertMayChangeAccountStatus(tx: Transaction, actorId: number, userId: number): Promise<void> {
  if (actorId === userId) throw ownAccount();
  if ((await hasSystemAdminPackage(tx, userId)) && !(await hasSystemAdminPackage(tx, actorId))) throw systemAdminOnly();
}

/**
 * Poziva se poslije oduzimanja paketa „System admin“ i poslije suspenzije, u istoj transakciji.
 * Zaključan paket reda istovremene izmjene, pa dva admina ne mogu u isto vrijeme ukloniti jedan drugog.
 */
export async function assertSystemAdminRemains(tx: Transaction): Promise<void> {
  const packageId = await lockSystemAdminPackage(tx);
  if ((await countActiveHolders(tx, packageId)) === 0) throw lastSystemAdmin();
}
