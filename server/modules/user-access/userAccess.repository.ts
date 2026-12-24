import { and, eq, inArray, sql, type SQL } from "drizzle-orm";
import type { ActionKey } from "@shared/access/catalog";
import { NO_PACKAGE } from "@shared/constants/package.const";
import { isNotDeleted } from "@shared/schema/audit";
import { accessActions, packageActions, packages, userActions, userPackages, users } from "@shared/schema/index";
import type { UserAccessListQuery } from "@shared/validation/access.schema";
import type { DbExecutor, Transaction } from "../../db/client";
import { isGrantableAction } from "../access/access.repository";
import { canHaveAccess, holdsNoPackage, holdsPackage, matchesPerson, personColumns } from "../access/people.repository";

function matchesPackageFilter(executor: DbExecutor, filter: UserAccessListQuery["package"]): SQL | undefined {
  if (filter === undefined) return undefined;
  return filter === NO_PACKAGE ? holdsNoPackage(executor) : holdsPackage(executor, filter);
}

export async function findPeoplePage(executor: DbExecutor, query: UserAccessListQuery) {
  const { page, pageSize, q } = query;
  const where: SQL | undefined = and(
    canHaveAccess,
    q ? matchesPerson(q) : undefined,
    matchesPackageFilter(executor, query.package),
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
