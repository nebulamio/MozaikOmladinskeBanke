import { inCatalogOrder } from "@shared/access/catalog";
import type { UserAccessDetails, UserAccessListItem } from "@shared/api/accessContract";
import type { ListResponse } from "@shared/api/listContract";
import { ACCESS_AUDIT_TYPE } from "@shared/constants/accessAudit.const";
import { SYSTEM_PACKAGE } from "@shared/constants/package.const";
import type { UserAccessInput, UserAccessListQuery } from "@shared/validation/access.schema";
import { db } from "../../db/client";
import { insertAccessAudit } from "../access/accessAudit.repository";
import { assertNotOwnAccess, lockAssignablePackages } from "../access/accessRules.service";
import { difference } from "../access/difference";
import {
  findHeldPackagesOfUsers,
  findPackagesOfUsers,
  findPerson,
  findTeamRolePackagesOfUsers,
} from "../access/people.repository";
import { lockAccount } from "../auth/user.repository";
import { userNotFound } from "../users/usersErrors";
import {
  addUserActions,
  addUserPackages,
  findDirectActions,
  findPackagesWithActions,
  findPeoplePage,
  removeUserActions,
  removeUserPackages,
} from "./userAccess.repository";

export async function listUserAccess(query: UserAccessListQuery): Promise<ListResponse<UserAccessListItem>> {
  const { people, total } = await findPeoplePage(db, query);
  const packagesByUser = await findHeldPackagesOfUsers(db, people.map(({ id }) => id));
  const items = people.map((person) => ({
    ...person,
    packages: packagesByUser.get(person.id) ?? [],
  }));
  return { items, total, page: query.page, pageSize: query.pageSize };
}

export async function getUserAccess(userId: number): Promise<UserAccessDetails> {
  const [user, rows, directActions, rolePackagesByUser] = await Promise.all([
    findPerson(db, userId),
    findPackagesWithActions(db, userId),
    findDirectActions(db, userId),
    findTeamRolePackagesOfUsers(db, [userId]),
  ]);
  if (!user) throw userNotFound();
  const rolePackageIds = new Set(rolePackagesByUser.get(userId)?.map(({ id }) => id));
  const packages = rows.map(({ isAssigned, ...item }) => ({
    isHeld: isAssigned || item.systemKey === SYSTEM_PACKAGE.USER_ZONE,
    hasTeamRole: rolePackageIds.has(item.id),
    item: { ...item, actions: inCatalogOrder(item.actions) },
  }));
  return {
    user,
    packages: packages.filter(({ isHeld }) => isHeld).map(({ item }) => item),
    teamRolePackages: packages.filter(({ hasTeamRole }) => hasTeamRole).map(({ item }) => item),
    directActions: inCatalogOrder(directActions),
    assignablePackages: packages
      .map(({ item }) => item)
      .filter(({ systemKey }) => systemKey === null),
  };
}

/**
 * Upisuje cijelo novo stanje pristupa kao razliku od trenutnog. Trenutno stanje čine samo neobrisani
 * paketi i akcije koje se mogu dodijeliti, pa stare dodjele koje osoba ne vidi ostaju netaknute.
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
    const changes = [packageIds.added, packageIds.removed, actions.added, actions.removed];
    if (changes.every((items) => items.length === 0)) return;
    await lockAssignablePackages(tx, [...packageIds.added, ...packageIds.removed]);

    await removeUserPackages(tx, userId, packageIds.removed);
    await addUserPackages(tx, userId, packageIds.added, actorId);
    await removeUserActions(tx, userId, actions.removed);
    await addUserActions(tx, userId, actions.added, actorId);

    await insertAccessAudit(tx, {
      type: ACCESS_AUDIT_TYPE.USER_ACCESS_CHANGED,
      actorId,
      userId,
      details: { before, after: input },
    });
  });
}
