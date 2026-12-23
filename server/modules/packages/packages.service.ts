import { ACTION_KEYS, type ActionKey } from "@shared/access/catalog";
import type { CreatedPackage, PackageDetails, PackageListItem } from "@shared/api/accessContract";
import type { ListResponse } from "@shared/api/listContract";
import { ACCESS_AUDIT_TYPE } from "@shared/constants/accessAudit.const";
import { SYSTEM_PACKAGE } from "@shared/constants/package.const";
import { PACKAGES_NAME_UNIQUE } from "@shared/schema/access.table";
import type { PackageInput, PackageListQuery } from "@shared/validation/access.schema";
import { db, type DbExecutor, type Transaction } from "../../db/client";
import { isUniqueViolation } from "../../db/dbError";
import { findActionsOfPackages } from "../access/access.repository";
import { insertAccessAudit } from "../access/accessAudit.repository";
import { packageNotFound, packageSystemLocked } from "../access/accessErrors";
import { assertMayChangePackageActions, createPackageGuard, lockPackageForChange } from "../access/accessRules.service";
import {
  addPackageActions,
  findPackage,
  findPackages,
  insertPackage,
  isPackageHeld,
  removePackageActions,
  softDeletePackage,
  updatePackageRow,
  type PackageRow,
} from "./packages.repository";
import { packageInUse, packageNameTaken } from "./packagesErrors";

/** „Korisničku zonu“ imaju svi bez dodjele, pa broj dodjela ne znači ništa. */
async function createItemMapper(executor: DbExecutor, actorId: number): Promise<(row: PackageRow) => PackageListItem> {
  const findRefusal = await createPackageGuard(executor, actorId);
  return (row) => ({
    ...row,
    userCount: row.systemKey === SYSTEM_PACKAGE.USER_ZONE ? null : row.userCount,
    canEdit: findRefusal(row) === null,
  });
}

/** Aktivne akcije paketa, redom iz kataloga. */
async function findActions(executor: DbExecutor, packageId: number): Promise<ActionKey[]> {
  const actions = await findActionsOfPackages(executor, [packageId]);
  return ACTION_KEYS.filter((key) => actions.includes(key));
}

/** O zauzetom nazivu odlučuje unique indeks, pa pravilo važi i kad dva zahtjeva stignu istovremeno. */
async function changeWithUniqueName<T>(change: (tx: Transaction) => Promise<T>): Promise<T> {
  try {
    return await db.transaction(change);
  } catch (error) {
    if (isUniqueViolation(error, PACKAGES_NAME_UNIQUE)) throw packageNameTaken();
    throw error;
  }
}

export async function listPackages(
  actorId: number,
  query: PackageListQuery,
): Promise<ListResponse<PackageListItem>> {
  const [{ items, total }, toItem] = await Promise.all([findPackages(db, query), createItemMapper(db, actorId)]);
  return { items: items.map(toItem), total, page: query.page, pageSize: query.pageSize };
}

export async function getPackage(actorId: number, packageId: number): Promise<PackageDetails> {
  const found = await findPackage(db, packageId);
  if (!found) throw packageNotFound();
  const [toItem, actions] = await Promise.all([createItemMapper(db, actorId), findActions(db, packageId)]);
  return { ...toItem(found), actions };
}

export function createPackage(actorId: number, { name, actions }: PackageInput): Promise<CreatedPackage> {
  return changeWithUniqueName(async (tx) => {
    await assertMayChangePackageActions(tx, actorId, actions);
    const id = await insertPackage(tx, name, actorId);
    await addPackageActions(tx, id, actions);
    await insertAccessAudit(tx, {
      type: ACCESS_AUDIT_TYPE.PACKAGE_CREATED,
      actorId,
      packageId: id,
      details: { before: null, after: { name, actions } },
    });
    return { id };
  });
}

export function updatePackage(actorId: number, packageId: number, { name, actions }: PackageInput): Promise<void> {
  return changeWithUniqueName(async (tx) => {
    const locked = await lockPackageForChange(tx, actorId, packageId);
    if (locked.systemKey !== null && locked.name !== name) throw packageSystemLocked();

    const current = await findActions(tx, packageId);
    const added = actions.filter((action) => !current.includes(action));
    const removed = current.filter((action) => !actions.includes(action));
    if (locked.name === name && added.length === 0 && removed.length === 0) return;
    await assertMayChangePackageActions(tx, actorId, [...added, ...removed]);

    await updatePackageRow(tx, packageId, name, actorId);
    await addPackageActions(tx, packageId, added);
    await removePackageActions(tx, packageId, removed);
    await insertAccessAudit(tx, {
      type: ACCESS_AUDIT_TYPE.PACKAGE_UPDATED,
      actorId,
      packageId,
      details: { before: { name: locked.name, actions: current }, after: { name, actions } },
    });
  });
}

export function deletePackage(actorId: number, packageId: number): Promise<void> {
  return db.transaction(async (tx) => {
    const locked = await lockPackageForChange(tx, actorId, packageId);
    if (locked.systemKey !== null) throw packageSystemLocked();
    const actions = await findActions(tx, packageId);
    await assertMayChangePackageActions(tx, actorId, actions);
    if (await isPackageHeld(tx, packageId)) throw packageInUse();

    await softDeletePackage(tx, packageId, actorId);
    await insertAccessAudit(tx, {
      type: ACCESS_AUDIT_TYPE.PACKAGE_DELETED,
      actorId,
      packageId,
      details: { before: { name: locked.name, actions }, after: null },
    });
  });
}
