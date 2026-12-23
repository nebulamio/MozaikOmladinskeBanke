import { and, eq, exists, inArray, isNull, notInArray, or, sql } from "drizzle-orm";
import { ACTION_KEYS, GRANTABLE_ACTION_KEYS, type ActionKey } from "@shared/access/catalog";
import { SYSTEM_PACKAGE, SYSTEM_PACKAGE_NAME, type SystemPackageKey } from "@shared/constants/package.const";
import { isNotDeleted } from "@shared/schema/audit";
import { accessActions, bankTeam, packageActions, packages, userActions, userBanks, userPackages } from "@shared/schema/index";
import type { DbExecutor, Transaction } from "../../db/client";

/**
 * Samo ovakve akcije vrijede kod dodjele: u katalogu su i smiju se dodijeliti.
 * Akcije system admina zato ne važe ni kad bi stajale u nečijem paketu, a ekrani ih ne prikazuju ni ne kopiraju.
 */
export const isGrantableAction = and(accessActions.isActive, inArray(accessActions.key, [...GRANTABLE_ACTION_KEYS]));

/** Unija akcija iz paketa osobe, paketa koji imaju svi i pojedinačnih akcija. */
export async function findGrantedActions(executor: DbExecutor, userId: number): Promise<ActionKey[]> {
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
      and(isGrantableAction, isNotDeleted(packages.deletedAt), or(eq(packages.systemKey, SYSTEM_PACKAGE.USER_ZONE), isAssigned)),
    );
  const direct = executor
    .select({ key: userActions.actionKey })
    .from(userActions)
    .innerJoin(accessActions, eq(accessActions.key, userActions.actionKey))
    .where(and(isGrantableAction, eq(userActions.userId, userId)));
  const rows = await fromPackages.union(direct);
  return rows.map(({ key }) => key);
}

/** Skida sve dodjele osobe i vraća šta je imala. */
export async function removeAllGrants(tx: Transaction, userId: number) {
  const removedPackages = await tx
    .delete(userPackages)
    .where(eq(userPackages.userId, userId))
    .returning({ id: userPackages.packageId });
  const removedActions = await tx
    .delete(userActions)
    .where(eq(userActions.userId, userId))
    .returning({ key: userActions.actionKey });
  const bankTeams = await tx
    .delete(bankTeam)
    .where(eq(bankTeam.userId, userId))
    .returning({ bankId: bankTeam.bankId, year: bankTeam.year, teamRole: bankTeam.teamRole });
  const banks = await tx
    .delete(userBanks)
    .where(eq(userBanks.userId, userId))
    .returning({ bankId: userBanks.bankId, year: userBanks.year });
  return {
    packageIds: removedPackages.map(({ id }) => id),
    actions: removedActions.map(({ key }) => key),
    bankTeams,
    banks,
  };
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

/** Paketi za filtere i kopiranje akcija; bez paketa koji imaju svi. */
export async function findPackageOptions(executor: DbExecutor) {
  return executor
    .select({ id: packages.id, name: packages.name, systemKey: packages.systemKey })
    .from(packages)
    .where(and(isNotDeleted(packages.deletedAt), isNull(packages.systemKey)))
    .orderBy(packages.name);
}

/** Nazivi i obrisanih paketa: historija pristupa ih i dalje pominje. */
export async function findPackageNames(executor: DbExecutor, packageIds: readonly number[]): Promise<Map<number, string>> {
  if (packageIds.length === 0) return new Map();
  const rows = await executor
    .select({ id: packages.id, name: packages.name })
    .from(packages)
    .where(inArray(packages.id, [...packageIds]));
  return new Map(rows.map(({ id, name }) => [id, name]));
}
