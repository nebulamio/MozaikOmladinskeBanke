import { and, eq, inArray, type SQL } from "drizzle-orm";
import type { BankListTeamMember, BankTeamMember, TeamAssignment } from "@shared/api/bankContract";
import type { TeamRole } from "@shared/constants/teamRole.const";
import { isNotDeleted } from "@shared/schema/audit";
import { bankTeam, banks, users } from "@shared/schema/index";
import type { DbExecutor, Transaction } from "../../../db/client";
import { personColumns } from "../../access/people.repository";
import type { BankYearKey } from "../bankYears.repository";

const isTeamOf = ({ bankId, year }: BankYearKey) => and(eq(bankTeam.bankId, bankId), eq(bankTeam.year, year));

export async function findTeam(executor: DbExecutor, key: BankYearKey): Promise<BankTeamMember[]> {
  return executor
    .select({ ...personColumns, teamRole: bankTeam.teamRole })
    .from(bankTeam)
    .innerJoin(users, eq(users.id, bankTeam.userId))
    .where(and(isTeamOf(key), isNotDeleted(users.deletedAt)))
    .orderBy(users.lastName, users.firstName, users.id);
}

/** Tim jedne godine za sve banke s jedne stranice liste, jednim upitom. */
export async function findTeamsOfBanks(
  executor: DbExecutor,
  bankIds: readonly number[],
  year: number | SQL<number>,
): Promise<Map<number, BankListTeamMember[]>> {
  const byBank = new Map<number, BankListTeamMember[]>(bankIds.map((id) => [id, []]));
  if (bankIds.length === 0) return byBank;
  const rows = await executor
    .select({
      bankId: bankTeam.bankId,
      id: users.id,
      firstName: users.firstName,
      lastName: users.lastName,
    })
    .from(bankTeam)
    .innerJoin(users, eq(users.id, bankTeam.userId))
    .where(and(inArray(bankTeam.bankId, [...bankIds]), eq(bankTeam.year, year), isNotDeleted(users.deletedAt)))
    .orderBy(users.lastName, users.firstName, users.id);
  for (const { bankId, ...member } of rows) byBank.get(bankId)?.push(member);
  return byBank;
}

/** Banke jedne godine za sve navedene osobe, jednim upitom. */
export async function findAssignmentsOfUsers(
  executor: DbExecutor,
  userIds: readonly number[],
  year: number,
): Promise<Map<number, TeamAssignment[]>> {
  const byUser = new Map<number, TeamAssignment[]>(userIds.map((id) => [id, []]));
  if (userIds.length === 0) return byUser;
  const rows = await executor
    .select({ userId: bankTeam.userId, bankId: bankTeam.bankId, place: banks.place, teamRole: bankTeam.teamRole })
    .from(bankTeam)
    .innerJoin(banks, eq(banks.id, bankTeam.bankId))
    .where(and(inArray(bankTeam.userId, [...userIds]), eq(bankTeam.year, year)))
    .orderBy(banks.place, banks.id);
  for (const { userId, ...assignment } of rows) byUser.get(userId)?.push(assignment);
  return byUser;
}

export async function insertTeamMember(
  tx: Transaction,
  key: BankYearKey,
  member: { userId: number; teamRole: TeamRole },
  createdBy: number,
): Promise<void> {
  await tx.insert(bankTeam).values({ ...key, ...member, createdBy });
}

/** Uloga koju je osoba imala, ili `undefined` ako nije bila u timu. */
export async function deleteTeamMember(
  tx: Transaction,
  key: BankYearKey,
  userId: number,
): Promise<TeamRole | undefined> {
  const [row] = await tx
    .delete(bankTeam)
    .where(and(isTeamOf(key), eq(bankTeam.userId, userId)))
    .returning({ teamRole: bankTeam.teamRole });
  return row?.teamRole;
}
