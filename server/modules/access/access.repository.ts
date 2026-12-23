import { and, eq, exists, inArray, isNull, notInArray, or, sql } from "drizzle-orm";
import { ACTION_KEYS, type ActionKey } from "@shared/access/catalog";
import { SYSTEM_PACKAGE, SYSTEM_PACKAGE_NAME, type SystemPackageKey } from "@shared/constants/package.const";
import { USER_STATUS } from "@shared/constants/user.const";
import { isNotDeleted } from "@shared/schema/audit";
import { accessActions, packageActions, packages, userActions, userPackages, users } from "@shared/schema/index";
import type { DbExecutor, Transaction } from "../../db/client";

/** Unija akcija iz paketa osobe, paketa koji imaju svi i pojedinačnih akcija. */
export async function findEffectiveActions(executor: DbExecutor, userId: number): Promise<ActionKey[]> {
  const isAssigned = exists(
    executor
      .select({ one: sql`1` })
      .from(userPackages)
      .where(and(eq(userPackages.packageId, packages.id), eq(userPackages.userId, userId))),
  );
  const fromPackages = executor
    .select({ key: packageActions.actionKey })
    .from(packageActions)
    .innerJoin(packages, eq(packages.id, packageActions.packageId))
    .innerJoin(accessActions, eq(accessActions.key, packageActions.actionKey))
    .where(
      and(
        accessActions.isActive,
        isNotDeleted(packages.deletedAt),
        or(eq(packages.systemKey, SYSTEM_PACKAGE.USER_ZONE), isAssigned),
      ),
    );
  const direct = executor
    .select({ key: userActions.actionKey })
    .from(userActions)
    .innerJoin(accessActions, eq(accessActions.key, userActions.actionKey))
    .where(and(accessActions.isActive, eq(userActions.userId, userId)));
  const rows = await fromPackages.union(direct);
  return rows.map(({ key }) => key);
}

/** Akcije iz koda upisuje u bazu; one kojih više nema označi neaktivnim. */
export async function syncActions(tx: Transaction): Promise<void> {
  await tx
    .insert(accessActions)
    .values(ACTION_KEYS.map((key) => ({ key })))
    .onConflictDoUpdate({ target: accessActions.key, set: { isActive: true }, setWhere: sql`NOT ${accessActions.isActive}` });
  await tx
    .update(accessActions)
    .set({ isActive: false })
    .where(and(accessActions.isActive, notInArray(accessActions.key, [...ACTION_KEYS])));
}

export async function ensureSystemPackage(tx: Transaction, systemKey: SystemPackageKey): Promise<void> {
  await tx
    .insert(packages)
    .values({ systemKey, name: SYSTEM_PACKAGE_NAME[systemKey] })
    .onConflictDoNothing({ target: packages.systemKey });
}

/**
 * Zaključava paket: ovako se redaju i provjere zadnjeg system admina. Slabije zaključavanje od
 * `update` je namjerno: dodjela paketa već drži red zbog stranog ključa, pa bi dvije dodjele čekale jedna drugu.
 */
export async function lockSystemAdminPackage(tx: Transaction): Promise<number> {
  const [found] = await tx
    .select({ id: packages.id })
    .from(packages)
    .where(eq(packages.systemKey, SYSTEM_PACKAGE.SYSTEM_ADMIN))
    .for("no key update");
  if (!found) throw new Error("System admin package is missing");
  return found.id;
}

export type LockedPackage = Pick<typeof packages.$inferSelect, "id" | "name" | "systemKey">;

/** Zaključava neobrisane pakete, uvijek istim redom, da se dvije izmjene ne blokiraju međusobno. */
export async function lockPackages(tx: Transaction, packageIds: readonly number[]): Promise<LockedPackage[]> {
  if (packageIds.length === 0) return [];
  return tx
    .select({ id: packages.id, name: packages.name, systemKey: packages.systemKey })
    .from(packages)
    .where(and(inArray(packages.id, [...packageIds]), isNotDeleted(packages.deletedAt)))
    .orderBy(packages.id)
    .for("no key update");
}

export async function findActionsOfPackages(executor: DbExecutor, packageIds: readonly number[]): Promise<ActionKey[]> {
  if (packageIds.length === 0) return [];
  const rows = await executor
    .selectDistinct({ key: packageActions.actionKey })
    .from(packageActions)
    .innerJoin(accessActions, eq(accessActions.key, packageActions.actionKey))
    .where(and(accessActions.isActive, inArray(packageActions.packageId, [...packageIds])));
  return rows.map(({ key }) => key);
}

export async function findPackageIdsOf(executor: DbExecutor, userId: number): Promise<number[]> {
  const rows = await executor
    .select({ id: userPackages.packageId })
    .from(userPackages)
    .where(eq(userPackages.userId, userId));
  return rows.map(({ id }) => id);
}

export async function hasSystemAdminPackage(executor: DbExecutor, userId: number): Promise<boolean> {
  const rows = await executor
    .select({ id: packages.id })
    .from(userPackages)
    .innerJoin(packages, eq(packages.id, userPackages.packageId))
    .where(and(eq(userPackages.userId, userId), eq(packages.systemKey, SYSTEM_PACKAGE.SYSTEM_ADMIN)));
  return rows.length > 0;
}

export async function grantAllActions(tx: Transaction, packageId: number): Promise<void> {
  await tx
    .insert(packageActions)
    .values(ACTION_KEYS.map((actionKey) => ({ packageId, actionKey })))
    .onConflictDoNothing();
}

/** Osobe s paketom koje se stvarno mogu prijaviti. */
export async function countActiveHolders(tx: Transaction, packageId: number): Promise<number> {
  return tx.$count(
    userPackages,
    and(
      eq(userPackages.packageId, packageId),
      exists(
        tx
          .select({ one: sql`1` })
          .from(users)
          .where(
            and(
              eq(users.id, userPackages.userId),
              eq(users.status, USER_STATUS.ACTIVE),
              isNull(users.deletedAt),
              sql`${users.emailVerifiedAt} IS NOT NULL`,
            ),
          ),
      ),
    ),
  );
}

/** Vraća `false` ako osoba paket već ima. */
export async function assignPackage(tx: Transaction, userId: number, packageId: number): Promise<boolean> {
  const added = await tx
    .insert(userPackages)
    .values({ userId, packageId })
    .onConflictDoNothing()
    .returning({ userId: userPackages.userId });
  return added.length > 0;
}

/** Paketi koji se mogu dodijeliti; paket koji imaju svi se ne dodjeljuje. */
export async function findPackageOptions(executor: DbExecutor) {
  return executor
    .select({ id: packages.id, name: packages.name, systemKey: packages.systemKey })
    .from(packages)
    .where(and(isNotDeleted(packages.deletedAt), sql`${packages.systemKey} IS DISTINCT FROM ${SYSTEM_PACKAGE.USER_ZONE}`))
    .orderBy(packages.name);
}
