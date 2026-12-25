import { and, eq, exists, inArray, isNotNull, not, notExists, or, sql, type SQL } from "drizzle-orm";
import type { Person } from "@shared/api/authContract";
import type { PackageOption } from "@shared/api/accessContract";
import { USER_STATUS } from "@shared/constants/user.const";
import { isNotDeleted } from "@shared/schema/audit";
import { bankTeam, packages, userPackages, users } from "@shared/schema/index";
import type { DbExecutor } from "../../db/client";
import { containsFoldedText } from "../../db/search";

/** Upiti koje dijele liste osoba (Korisnici, Osobe i ekrani, Ljudi). */

export const personColumns = {
  id: users.id,
  email: users.email,
  firstName: users.firstName,
  lastName: users.lastName,
};

/** System adminu se ništa ne dodjeljuje, pa ga u dodjeli pristupa i banaka nema. */
export const canHaveAccess = and(isNotDeleted(users.deletedAt), not(users.isSystemAdmin));

/** Račun kojim se osoba može prijaviti: aktivan i s potvrđenim emailom. */
export const isActiveAccount = sql<boolean>`(${users.status} = ${USER_STATUS.ACTIVE} AND ${isNotNull(users.emailVerifiedAt)})`;

export async function findPerson(executor: DbExecutor, userId: number): Promise<Person | undefined> {
  const [person] = await executor
    .select(personColumns)
    .from(users)
    .where(and(eq(users.id, userId), canHaveAccess));
  return person;
}

/** Svaka riječ iz pretrage mora biti u imenu, prezimenu ili emailu, bilo kojim redom i bez razlike u kvačicama. */
export function matchesPerson(text: string): SQL | undefined {
  const person = sql`${users.firstName} || ' ' || ${users.lastName} || ' ' || ${users.email}`;
  const words = text.split(/\s+/).filter(Boolean);
  return and(...words.map((word) => containsFoldedText(person, word)));
}

/** Neobrisani paketi dodijeljeni osobi iz vanjskog upita; `isWanted` ih sužava. */
function assignedPackages(executor: DbExecutor, isWanted?: SQL) {
  return executor
    .select({ one: sql`1` })
    .from(userPackages)
    .innerJoin(packages, eq(packages.id, userPackages.packageId))
    .where(and(eq(userPackages.userId, users.id), isNotDeleted(packages.deletedAt), isWanted));
}

/** Paket uloge nema `user_packages`: osoba ga ima kroz ulogu u timu bilo koje banke i godine. */
function teamRolePackages(executor: DbExecutor, isWanted?: SQL) {
  return executor
    .select({ one: sql`1` })
    .from(bankTeam)
    .innerJoin(packages, eq(packages.systemKey, bankTeam.teamRole))
    .where(and(eq(bankTeam.userId, users.id), isWanted));
}

/** Osoba ima paket dodjelom ili, za paket uloge, ulogom u timu. */
export function holdsPackage(executor: DbExecutor, packageId: number): SQL | undefined {
  const isThisPackage = eq(packages.id, packageId);
  return or(exists(assignedPackages(executor, isThisPackage)), exists(teamRolePackages(executor, isThisPackage)));
}

/** Osoba nema nijedan paket osim onog koji imaju svi. */
export function holdsNoPackage(executor: DbExecutor): SQL | undefined {
  return and(notExists(assignedPackages(executor)), notExists(teamRolePackages(executor)));
}

type PackageOfUser = PackageOption & { userId: number };

function groupByUser(userIds: readonly number[], rows: readonly PackageOfUser[]): Map<number, PackageOption[]> {
  const byUser = new Map<number, PackageOption[]>(userIds.map((id) => [id, []]));
  for (const { userId, ...option } of rows) byUser.get(userId)?.push(option);
  return byUser;
}

const packageOfUserColumns = { id: packages.id, name: packages.name, systemKey: packages.systemKey };

/** Ručno dodijeljeni paketi za sve osobe s jedne stranice liste, jednim upitom. */
export async function findPackagesOfUsers(
  executor: DbExecutor,
  userIds: readonly number[],
): Promise<Map<number, PackageOption[]>> {
  if (userIds.length === 0) return new Map();
  const rows = await executor
    .select({ userId: userPackages.userId, ...packageOfUserColumns })
    .from(userPackages)
    .innerJoin(packages, eq(packages.id, userPackages.packageId))
    .where(and(inArray(userPackages.userId, [...userIds]), isNotDeleted(packages.deletedAt)))
    .orderBy(packages.name);
  return groupByUser(userIds, rows);
}

/** Paketi uloga koje osobe imaju u timovima banaka, za sve osobe s jedne stranice liste, jednim upitom. */
export async function findTeamRolePackagesOfUsers(
  executor: DbExecutor,
  userIds: readonly number[],
): Promise<Map<number, PackageOption[]>> {
  if (userIds.length === 0) return new Map();
  const rows = await executor
    .selectDistinct({ userId: bankTeam.userId, ...packageOfUserColumns })
    .from(bankTeam)
    .innerJoin(packages, eq(packages.systemKey, bankTeam.teamRole))
    .where(inArray(bankTeam.userId, [...userIds]))
    .orderBy(packages.name);
  return groupByUser(userIds, rows);
}

/** Sve što se uz osobu prikazuje kao njen paket: paketi uloga, pa ručno dodijeljeni. Paket koji imaju svi se ne navodi. */
export async function findHeldPackagesOfUsers(
  executor: DbExecutor,
  userIds: readonly number[],
): Promise<Map<number, PackageOption[]>> {
  const [rolePackages, assigned] = await Promise.all([
    findTeamRolePackagesOfUsers(executor, userIds),
    findPackagesOfUsers(executor, userIds),
  ]);
  return new Map(userIds.map((id) => [id, [...(rolePackages.get(id) ?? []), ...(assigned.get(id) ?? [])]]));
}
