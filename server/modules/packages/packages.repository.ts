import { and, eq, exists, inArray, sql, type SQL } from "drizzle-orm";
import type { ActionKey } from "@shared/access/catalog";
import type { PackageListItem } from "@shared/api/accessContract";
import { isNotDeleted } from "@shared/schema/audit";
import { accessActions, bankTeam, packageActions, packages, userPackages, users } from "@shared/schema/index";
import type { PackageListQuery } from "@shared/validation/access.schema";
import type { DbExecutor, Transaction } from "../../db/client";
import { containsFoldedText } from "../../db/search";
import { isGrantableAction } from "../access/access.repository";

/** Neobrisane osobe kojima je paket dodijeljen; `packageId` je broj ili kolona vanjskog upita. */
function countHolders(executor: DbExecutor, packageId: number | typeof packages.id) {
  const isExistingUser = exists(
    executor
      .select({ one: sql`1` })
      .from(users)
      .where(and(eq(users.id, userPackages.userId), isNotDeleted(users.deletedAt))),
  );
  return executor.$count(userPackages, and(eq(userPackages.packageId, packageId), isExistingUser));
}

/** Paket uloge nema `user_packages`: imaju ga osobe s tom ulogom u timu bilo koje banke i godine. */
const countTeamHolders = sql<number>`(
  SELECT count(DISTINCT ${bankTeam.userId})::integer
  FROM ${bankTeam} JOIN ${users} ON ${users.id} = ${bankTeam.userId} AND ${isNotDeleted(users.deletedAt)}
  WHERE ${bankTeam.teamRole} = ${packages.systemKey}
)`;

/** Akcija koja ne može dati pristup se ni ne broji. */
function countGrantableActions(executor: DbExecutor) {
  const isGrantable = exists(
    executor
      .select({ one: sql`1` })
      .from(accessActions)
      .where(and(eq(accessActions.key, packageActions.actionKey), isGrantableAction)),
  );
  return executor.$count(packageActions, and(eq(packageActions.packageId, packages.id), isGrantable));
}

/** Red iz baze; paketu koji imaju svi servis sklanja broj osoba. */
export type PackageRow = Omit<PackageListItem, "userCount"> & { userCount: number };

function selectListItems(executor: DbExecutor) {
  return executor
    .select({
      id: packages.id,
      name: packages.name,
      systemKey: packages.systemKey,
      actionCount: countGrantableActions(executor),
      userCount: sql<number>`${countHolders(executor, packages.id)} + ${countTeamHolders}`.mapWith(Number),
    })
    .from(packages);
}

export async function findPackages(
  executor: DbExecutor,
  { page, pageSize, q }: PackageListQuery,
): Promise<{ items: PackageRow[]; total: number }> {
  const where: SQL | undefined = and(
    isNotDeleted(packages.deletedAt),
    q === undefined ? undefined : containsFoldedText(packages.name, q),
  );
  const [items, total] = await Promise.all([
    selectListItems(executor)
      .where(where)
      // Sistemski paketi su prvi.
      .orderBy(sql`${packages.systemKey} IS NULL`, packages.name, packages.id)
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    executor.$count(packages, where),
  ]);
  return { items, total };
}

export async function findPackage(executor: DbExecutor, packageId: number): Promise<PackageRow | undefined> {
  const [row] = await selectListItems(executor).where(and(eq(packages.id, packageId), isNotDeleted(packages.deletedAt)));
  return row;
}

export async function findPackageActions(executor: DbExecutor, packageId: number): Promise<ActionKey[]> {
  const rows = await executor
    .select({ key: packageActions.actionKey })
    .from(packageActions)
    .innerJoin(accessActions, eq(accessActions.key, packageActions.actionKey))
    .where(and(isGrantableAction, eq(packageActions.packageId, packageId)));
  return rows.map(({ key }) => key);
}

/** Poziva se poslije zaključavanja paketa, pa se dodjela ne može desiti između provjere i brisanja. */
export async function isPackageHeld(tx: Transaction, packageId: number): Promise<boolean> {
  return (await countHolders(tx, packageId)) > 0;
}

export async function insertPackage(tx: Transaction, name: string, actorId: number): Promise<number> {
  const [created] = await tx
    .insert(packages)
    .values({ name, createdBy: actorId, updatedBy: actorId })
    .returning({ id: packages.id });
  if (!created) throw new Error("Package insert returned no row");
  return created.id;
}

/** I kad se mijenjaju samo akcije, red paketa pamti ko ga je i kada zadnji mijenjao. */
export async function updatePackageRow(tx: Transaction, packageId: number, name: string, actorId: number): Promise<void> {
  await tx.update(packages).set({ name, updatedBy: actorId }).where(eq(packages.id, packageId));
}

export async function softDeletePackage(tx: Transaction, packageId: number, actorId: number): Promise<void> {
  await tx
    .update(packages)
    .set({ deletedAt: sql`now()`, deletedBy: actorId, updatedBy: actorId })
    .where(eq(packages.id, packageId));
}

export async function addPackageActions(tx: Transaction, packageId: number, actions: readonly ActionKey[]): Promise<void> {
  if (actions.length === 0) return;
  await tx.insert(packageActions).values(actions.map((actionKey) => ({ packageId, actionKey })));
}

export async function removePackageActions(
  tx: Transaction,
  packageId: number,
  actions: readonly ActionKey[],
): Promise<void> {
  if (actions.length === 0) return;
  await tx
    .delete(packageActions)
    .where(and(eq(packageActions.packageId, packageId), inArray(packageActions.actionKey, [...actions])));
}
