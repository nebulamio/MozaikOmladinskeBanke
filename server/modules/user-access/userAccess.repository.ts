import { and, count, eq, inArray, not, sql, type SQL } from "drizzle-orm";
import type { ActionKey } from "@shared/access/catalog";
import type { CurrentUser } from "@shared/api/authContract";
import { isNotDeleted } from "@shared/schema/audit";
import { accessActions, packageActions, packages, userActions, userPackages, users } from "@shared/schema/index";
import type { UserAccessListQuery } from "@shared/validation/access.schema";
import type { DbExecutor, Transaction } from "../../db/client";
import { isGrantableAction } from "../access/access.repository";
import { holdsPackage, matchesPerson } from "../access/people.repository";

const personColumns = {
  id: users.id,
  email: users.email,
  firstName: users.firstName,
  lastName: users.lastName,
};

/** System adminu se ništa ne dodjeljuje, pa ga ovdje nema. */
const canHaveAccess = and(isNotDeleted(users.deletedAt), not(users.isSystemAdmin));

export async function findPeoplePage(executor: DbExecutor, { page, pageSize, q, packageId }: UserAccessListQuery) {
  const where: SQL | undefined = and(
    canHaveAccess,
    q ? matchesPerson(q) : undefined,
    packageId === undefined ? undefined : holdsPackage(executor, packageId),
  );
  const [people, total] = await Promise.all([
    executor
      .select(personColumns)
      .from(users)
      .where(where)
      .orderBy(users.lastName, users.firstName, users.id)
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    executor.$count(users, where),
  ]);
  return { people, total };
}

export async function findPerson(executor: DbExecutor, userId: number): Promise<CurrentUser | undefined> {
  const [person] = await executor
    .select(personColumns)
    .from(users)
    .where(and(eq(users.id, userId), canHaveAccess));
  return person;
}

/** Broj pojedinačnih akcija za sve osobe s jedne stranice; osobe bez ijedne nema u mapi. */
export async function countDirectActions(
  executor: DbExecutor,
  userIds: readonly number[],
): Promise<Map<number, number>> {
  if (userIds.length === 0) return new Map();
  const rows = await executor
    .select({ userId: userActions.userId, actionCount: count() })
    .from(userActions)
    .innerJoin(accessActions, eq(accessActions.key, userActions.actionKey))
    .where(and(isGrantableAction, inArray(userActions.userId, [...userIds])))
    .groupBy(userActions.userId);
  return new Map(rows.map(({ userId, actionCount }) => [userId, actionCount]));
}

export async function findDirectActions(executor: DbExecutor, userId: number): Promise<ActionKey[]> {
  const rows = await executor
    .select({ key: userActions.actionKey })
    .from(userActions)
    .innerJoin(accessActions, eq(accessActions.key, userActions.actionKey))
    .where(and(isGrantableAction, eq(userActions.userId, userId)));
  return rows.map(({ key }) => key);
}

/** Svi neobrisani paketi s njihovim akcijama; `isAssigned` kaže ima li ga osoba. */
export async function findPackagesWithActions(executor: DbExecutor, userId: number) {
  return executor
    .select({
      id: packages.id,
      name: packages.name,
      systemKey: packages.systemKey,
      isAssigned: sql<boolean>`bool_or(${userPackages.userId} IS NOT NULL)`,
      actions: sql<ActionKey[]>`coalesce(array_agg(${accessActions.key}) FILTER (WHERE ${accessActions.key} IS NOT NULL), '{}')`,
    })
    .from(packages)
    .leftJoin(userPackages, and(eq(userPackages.packageId, packages.id), eq(userPackages.userId, userId)))
    .leftJoin(packageActions, eq(packageActions.packageId, packages.id))
    .leftJoin(accessActions, and(eq(accessActions.key, packageActions.actionKey), isGrantableAction))
    .where(isNotDeleted(packages.deletedAt))
    .groupBy(packages.id)
    .orderBy(packages.name);
}

export async function addUserPackages(
  tx: Transaction,
  userId: number,
  packageIds: readonly number[],
  createdBy: number,
): Promise<void> {
  if (packageIds.length === 0) return;
  await tx.insert(userPackages).values(packageIds.map((packageId) => ({ userId, packageId, createdBy })));
}

export async function removeUserPackages(tx: Transaction, userId: number, packageIds: readonly number[]): Promise<void> {
  if (packageIds.length === 0) return;
  await tx
    .delete(userPackages)
    .where(and(eq(userPackages.userId, userId), inArray(userPackages.packageId, [...packageIds])));
}

export async function addUserActions(
  tx: Transaction,
  userId: number,
  actions: readonly ActionKey[],
  createdBy: number,
): Promise<void> {
  if (actions.length === 0) return;
  await tx.insert(userActions).values(actions.map((actionKey) => ({ userId, actionKey, createdBy })));
}

export async function removeUserActions(tx: Transaction, userId: number, actions: readonly ActionKey[]): Promise<void> {
  if (actions.length === 0) return;
  await tx.delete(userActions).where(and(eq(userActions.userId, userId), inArray(userActions.actionKey, [...actions])));
}
