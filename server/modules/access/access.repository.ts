import { and, eq, exists, inArray, isNull, ne, not, notInArray, or, sql, type SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { ACTION_KEYS, GRANTABLE_ACTION_KEYS, type ActionKey } from "@shared/access/catalog";
import { SYSTEM_PACKAGE, SYSTEM_PACKAGE_NAME, type SystemPackageKey } from "@shared/constants/package.const";
import { isNotDeleted } from "@shared/schema/audit";
import {
  accessActions,
  bankTeam,
  packageActions,
  packages,
  userActions,
  userBanks,
  userPackages,
  users,
} from "@shared/schema/index";
import type { DbExecutor, Transaction } from "../../db/client";

/**
 * Samo ovakve akcije vrijede kod dodjele: u katalogu su i smiju se dodijeliti.
 * Akcije system admina zato ne važe ni kad bi stajale u nečijem paketu, a ekrani ih ne prikazuju ni ne kopiraju.
 */
export const isGrantableAction = and(accessActions.isActive, inArray(accessActions.key, [...GRANTABLE_ACTION_KEYS]));

/**
 * Odakle osoba dobija akcije: iz svojih paketa i paketa koji imaju svi, i pojedinačno.
 * `user` je ID jedne osobe ili kolona `users.id` kad se pita za svaku osobu iz upita.
 */
function grantQueries(executor: DbExecutor, user: number | AnyPgColumn, actions?: readonly ActionKey[]) {
  const isAssigned = exists(
    executor
      .select({ one: sql`1` })
      .from(userPackages)
      .where(and(eq(userPackages.packageId, packages.id), eq(userPackages.userId, user))),
  );
  const fromPackages = executor
    .select({ key: packageActions.actionKey })
    .from(packageActions)
    .innerJoin(packages, eq(packages.id, packageActions.packageId))
    .innerJoin(accessActions, eq(accessActions.key, packageActions.actionKey))
    .where(
      and(
        isGrantableAction,
        actions && inArray(packageActions.actionKey, [...actions]),
        isNotDeleted(packages.deletedAt),
        or(eq(packages.systemKey, SYSTEM_PACKAGE.USER_ZONE), isAssigned),
      ),
    );
  const direct = executor
    .select({ key: userActions.actionKey })
    .from(userActions)
    .innerJoin(accessActions, eq(accessActions.key, userActions.actionKey))
    .where(and(isGrantableAction, actions && inArray(userActions.actionKey, [...actions]), eq(userActions.userId, user)));
  return { fromPackages, direct };
}

/** Unija akcija iz paketa osobe, paketa koji imaju svi i pojedinačnih akcija. */
export async function findGrantedActions(executor: DbExecutor, userId: number): Promise<ActionKey[]> {
  const { fromPackages, direct } = grantQueries(executor, userId);
  const rows = await fromPackages.union(direct);
  return rows.map(({ key }) => key);
}

/** Uslov nad `users`: osoba ima bar jednu od akcija. System admin nema dodjela, pa ga ovaj uslov ne nalazi. */
export function holdsAnyAction(executor: DbExecutor, actions: readonly ActionKey[]): SQL | undefined {
  const { fromPackages, direct } = grantQueries(executor, users.id, actions);
  return or(exists(fromPackages), exists(direct));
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

/** Dodaje akcije iz koda kojih u bazi nema; postojeće ne mijenja. */
export async function ensureActions(tx: Transaction): Promise<void> {
  await tx
    .insert(accessActions)
    .values(ACTION_KEYS.map((key) => ({ key })))
    .onConflictDoNothing({ target: accessActions.key });
}

/** Akcije iz koda su aktivne, a one kojih u kodu više nema neaktivne. */
export async function syncActionStatus(tx: Transaction): Promise<void> {
  await tx
    .update(accessActions)
    .set({ isActive: true })
    .where(and(not(accessActions.isActive), inArray(accessActions.key, [...ACTION_KEYS])));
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

/** Paketi za filtere i kopiranje akcija; bez paketa koji imaju svi. Paketi uloga su prvi, kao u listi paketa. */
export async function findPackageOptions(executor: DbExecutor) {
  return executor
    .select({ id: packages.id, name: packages.name, systemKey: packages.systemKey })
    .from(packages)
    .where(
      and(
        isNotDeleted(packages.deletedAt),
        or(isNull(packages.systemKey), ne(packages.systemKey, SYSTEM_PACKAGE.USER_ZONE)),
      ),
    )
    .orderBy(sql`${packages.systemKey} IS NULL`, packages.name);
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
