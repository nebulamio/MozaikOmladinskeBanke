import { and, eq, exists, inArray, isNotNull, not, sql, type SQL } from "drizzle-orm";
import type { CurrentUser } from "@shared/api/authContract";
import type { PackageOption } from "@shared/api/accessContract";
import { USER_STATUS } from "@shared/constants/user.const";
import { isNotDeleted } from "@shared/schema/audit";
import { packages, userPackages, users } from "@shared/schema/index";
import type { DbExecutor } from "../../db/client";
import { containsText } from "../../db/search";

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

export async function findPerson(executor: DbExecutor, userId: number): Promise<CurrentUser | undefined> {
  const [person] = await executor
    .select(personColumns)
    .from(users)
    .where(and(eq(users.id, userId), canHaveAccess));
  return person;
}

export function matchesPerson(text: string): SQL {
  return containsText(sql`${users.firstName} || ' ' || ${users.lastName} || ' ' || ${users.email}`, text);
}

export function holdsPackage(executor: DbExecutor, packageId: number): SQL {
  return exists(
    executor
      .select({ one: sql`1` })
      .from(userPackages)
      .where(and(eq(userPackages.userId, users.id), eq(userPackages.packageId, packageId))),
  );
}

/** Dodijeljeni paketi za sve osobe s jedne stranice liste, jednim upitom. */
export async function findPackagesOfUsers(
  executor: DbExecutor,
  userIds: readonly number[],
): Promise<Map<number, PackageOption[]>> {
  const byUser = new Map<number, PackageOption[]>(userIds.map((id) => [id, []]));
  if (userIds.length === 0) return byUser;
  const rows = await executor
    .select({ userId: userPackages.userId, id: packages.id, name: packages.name, systemKey: packages.systemKey })
    .from(userPackages)
    .innerJoin(packages, eq(packages.id, userPackages.packageId))
    .where(and(inArray(userPackages.userId, [...userIds]), isNotDeleted(packages.deletedAt)))
    .orderBy(packages.name);
  for (const { userId, ...option } of rows) byUser.get(userId)?.push(option);
  return byUser;
}
