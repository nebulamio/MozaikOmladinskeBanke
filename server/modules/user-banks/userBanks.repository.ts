import { and, eq, exists, inArray, or, sql, type SQL } from "drizzle-orm";
import type { CurrentUser } from "@shared/api/authContract";
import type { UserBanks } from "@shared/api/userBanksContract";
import { bankTeam, banks, userBanks, users } from "@shared/schema/index";
import type { UserBanksListQuery } from "@shared/validation/userBanks.schema";
import type { DbExecutor, Transaction } from "../../db/client";
import { canHaveAccess, matchesPerson, personColumns } from "../access/people.repository";

/** Ima banku te godine, dodijeljenu ili kroz tim. */
function hasBank(executor: DbExecutor, bankId: number, year: number): SQL | undefined {
  const [assigned, inTeam] = [userBanks, bankTeam].map((table) =>
    exists(
      executor
        .select({ one: sql`1` })
        .from(table)
        .where(and(eq(table.userId, users.id), eq(table.bankId, bankId), eq(table.year, year))),
    ),
  );
  return or(assigned, inTeam);
}

export async function findPeoplePage(
  executor: DbExecutor,
  { page, pageSize, q, year, bank }: UserBanksListQuery,
): Promise<{ people: CurrentUser[]; total: number }> {
  const where = and(
    canHaveAccess,
    q ? matchesPerson(q) : undefined,
    bank === undefined ? undefined : hasBank(executor, bank, year),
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

/** Dodijeljene banke jedne godine za sve navedene osobe, jednim upitom. */
export async function findBanksOfUsers(
  executor: DbExecutor,
  userIds: readonly number[],
  year: number,
): Promise<Map<number, UserBanks["assigned"]>> {
  const byUser = new Map<number, UserBanks["assigned"]>(userIds.map((id) => [id, []]));
  if (userIds.length === 0) return byUser;
  const rows = await executor
    .select({ userId: userBanks.userId, id: banks.id, place: banks.place })
    .from(userBanks)
    .innerJoin(banks, eq(banks.id, userBanks.bankId))
    .where(and(inArray(userBanks.userId, [...userIds]), eq(userBanks.year, year)))
    .orderBy(banks.place, banks.id);
  for (const { userId, ...bank } of rows) byUser.get(userId)?.push(bank);
  return byUser;
}

export async function addUserBanks(
  tx: Transaction,
  { userId, year }: { userId: number; year: number },
  bankIds: readonly number[],
  createdBy: number,
): Promise<void> {
  if (bankIds.length === 0) return;
  await tx.insert(userBanks).values(bankIds.map((bankId) => ({ userId, bankId, year, createdBy })));
}

export async function removeUserBanks(
  tx: Transaction,
  { userId, year }: { userId: number; year: number },
  bankIds: readonly number[],
): Promise<void> {
  if (bankIds.length === 0) return;
  await tx
    .delete(userBanks)
    .where(and(eq(userBanks.userId, userId), eq(userBanks.year, year), inArray(userBanks.bankId, [...bankIds])));
}
