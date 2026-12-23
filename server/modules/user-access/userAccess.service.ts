import { ACTION_KEYS, type ActionKey } from "@shared/access/catalog";
import type { UserAccessDetails, UserAccessListItem } from "@shared/api/accessContract";
import type { ListResponse } from "@shared/api/listContract";
import { ACCESS_AUDIT_TYPE } from "@shared/constants/accessAudit.const";
import { SYSTEM_PACKAGE } from "@shared/constants/package.const";
import type { UserAccessInput, UserAccessListQuery } from "@shared/validation/access.schema";
import { db } from "../../db/client";
import { insertAccessAudit } from "../access/accessAudit.repository";
import {
  assertMayChangeUserAccess,
  assertNotOwnAccess,
  assertSystemAdminRemains,
  createAssignCheck,
} from "../access/accessRules.service";
import { findPackagesOfUsers } from "../access/people.repository";
import { lockAccount } from "../auth/user.repository";
import { userNotFound } from "../users/usersErrors";
import {
  addUserActions,
  addUserPackages,
  countDirectActions,
  findDirectActions,
  findPackagesWithActions,
  findPeoplePage,
  findPerson,
  removeUserActions,
  removeUserPackages,
} from "./userAccess.repository";

const inCatalogOrder = (actions: readonly ActionKey[]) => ACTION_KEYS.filter((key) => actions.includes(key));

function difference<T>(before: readonly T[], after: readonly T[]): { added: T[]; removed: T[] } {
  return {
    added: after.filter((item) => !before.includes(item)),
    removed: before.filter((item) => !after.includes(item)),
  };
}

export async function listUserAccess(query: UserAccessListQuery): Promise<ListResponse<UserAccessListItem>> {
  const { people, total } = await findPeoplePage(db, query);
  const userIds = people.map(({ id }) => id);
  const [packagesByUser, actionCountByUser] = await Promise.all([
    findPackagesOfUsers(db, userIds),
    countDirectActions(db, userIds),
  ]);
  const items = people.map((person) => ({
    ...person,
    packages: packagesByUser.get(person.id) ?? [],
    directActionCount: actionCountByUser.get(person.id) ?? 0,
  }));
  return { items, total, page: query.page, pageSize: query.pageSize };
}

export async function getUserAccess(actorId: number, userId: number): Promise<UserAccessDetails> {
  const [user, rows, directActions, canAssign] = await Promise.all([
    findPerson(db, userId),
    findPackagesWithActions(db, userId),
    findDirectActions(db, userId),
    createAssignCheck(db, actorId),
  ]);
  if (!user) throw userNotFound();
  const packages = rows.map(({ isAssigned, ...item }) => ({
    isHeld: isAssigned || item.systemKey === SYSTEM_PACKAGE.USER_ZONE,
    item: { ...item, actions: inCatalogOrder(item.actions) },
  }));
  return {
    user,
    packages: packages.filter(({ isHeld }) => isHeld).map(({ item }) => item),
    directActions: inCatalogOrder(directActions),
    assignablePackages: packages
      .filter(({ item }) => item.systemKey !== SYSTEM_PACKAGE.USER_ZONE)
      .map(({ item }) => ({ ...item, canAssign: canAssign(item) })),
  };
}

/**
 * Upisuje cijelo novo stanje pristupa kao razliku od trenutnog. Trenutno stanje čine samo neobrisani
 * paketi i aktivne akcije, pa stare dodjele koje osoba ne vidi ostaju netaknute.
 */
export async function updateUserAccess(actorId: number, userId: number, input: UserAccessInput): Promise<void> {
  assertNotOwnAccess(actorId, userId);
  await db.transaction(async (tx) => {
    if (!(await lockAccount(tx, userId))) throw userNotFound();
    const heldPackages = (await findPackagesOfUsers(tx, [userId])).get(userId) ?? [];
    const before = {
      packageIds: heldPackages.map(({ id }) => id),
      actions: inCatalogOrder(await findDirectActions(tx, userId)),
    };
    const packageIds = difference(before.packageIds, input.packageIds);
    const actions = difference(before.actions, input.actions);
    const changed = {
      packageIds: [...packageIds.added, ...packageIds.removed],
      actions: [...actions.added, ...actions.removed],
    };
    if (changed.packageIds.length === 0 && changed.actions.length === 0) return;
    await assertMayChangeUserAccess(tx, actorId, changed);

    await removeUserPackages(tx, userId, packageIds.removed);
    await addUserPackages(tx, userId, packageIds.added, actorId);
    await removeUserActions(tx, userId, actions.removed);
    await addUserActions(tx, userId, actions.added, actorId);

    const systemAdmin = heldPackages.find(({ systemKey }) => systemKey === SYSTEM_PACKAGE.SYSTEM_ADMIN);
    if (systemAdmin && packageIds.removed.includes(systemAdmin.id)) await assertSystemAdminRemains(tx);

    await insertAccessAudit(tx, {
      type: ACCESS_AUDIT_TYPE.USER_ACCESS_CHANGED,
      actorId,
      userId,
      details: { before, after: input },
    });
  });
}
