import { SYSTEM_PACKAGE } from "@shared/constants/package.const";
import type { Transaction } from "../../db/client";
import { lockPackages, type LockedPackage } from "./access.repository";
import { ownAccess, ownAccount, packageNotFound, packageSystemLocked, packageUnknown } from "./accessErrors";

/*
 * Pravila za izmjene pristupa, jednaka za sve module. Pakete, pristup i stanje računa mijenja samo system admin:
 * te akcije su u katalogu označene s `isSystemAdminOnly`, a rute ih izjavljuju.
 * Njegov paket daje samo seed, pa ga aplikacija nikome ne može ni dati ni oduzeti.
 * Redoslijed zaključavanja je uvijek osoba, pa paketi; stanje „prije“ se čita tek poslije zaključavanja, a upisuje se samo razlika.
 */

/** Prije čitanja i upisa: vlastiti pristup se ne mijenja. */
export function assertNotOwnAccess(actorId: number, userId: number): void {
  if (actorId === userId) throw ownAccess();
}

/** Zaključava pakete koji se dodjeljuju ili oduzimaju, poslije `lockAccount` nad osobom. Sistemski paketi se ne dodjeljuju. */
export async function lockAssignablePackages(tx: Transaction, packageIds: readonly number[]): Promise<void> {
  const locked = await lockPackages(tx, packageIds);
  const isAssignable = locked.every(({ systemKey }) => systemKey === null);
  if (locked.length !== new Set(packageIds).size || !isAssignable) throw packageUnknown();
}

/** Zaključava paket za izmjenu ili brisanje; poslije toga modul čita njegove akcije. „System admin“ se ne mijenja. */
export async function lockPackageForChange(tx: Transaction, packageId: number): Promise<LockedPackage> {
  const [found] = await lockPackages(tx, [packageId]);
  if (!found) throw packageNotFound();
  if (found.systemKey === SYSTEM_PACKAGE.SYSTEM_ADMIN) throw packageSystemLocked();
  return found;
}

/** Prije suspenzije i aktivacije: vlastiti račun se ne mijenja. */
export function assertNotOwnAccount(actorId: number, userId: number): void {
  if (actorId === userId) throw ownAccount();
}
