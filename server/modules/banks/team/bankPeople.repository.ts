import { and, eq, exists, inArray, isNotNull, or, sql, type SQL } from "drizzle-orm";
import type { BankOption, BankPerson } from "@shared/api/bankContract";
import type { TeamRole } from "@shared/constants/teamRole.const";
import { USER_STATUS } from "@shared/constants/user.const";
import { bankTeam, bankYears, banks, users } from "@shared/schema/index";
import type { BankPeopleListQuery, TeamCandidatesQuery } from "@shared/validation/bankTeam.schema";
import type { DbExecutor, Transaction } from "../../../db/client";
import { canHaveAccess, matchesPerson, personColumns } from "../../access/people.repository";

type PersonRow = Omit<BankPerson, "assignments">;

const isActiveAccount = sql<boolean>`(${users.status} = ${USER_STATUS.ACTIVE} AND ${isNotNull(users.emailVerifiedAt)})`;
const listColumns = { ...personColumns, isActive: isActiveAccount };

function isInTeam(executor: DbExecutor, year: number, filter: { bankId?: number; teamRole?: TeamRole } = {}): SQL {
  return exists(
    executor
      .select({ one: sql`1` })
      .from(bankTeam)
      .where(
        and(
          eq(bankTeam.userId, users.id),
          eq(bankTeam.year, year),
          filter.bankId === undefined ? undefined : eq(bankTeam.bankId, filter.bankId),
          filter.teamRole && eq(bankTeam.teamRole, filter.teamRole),
        ),
      ),
  );
}

/** Aktivne osobe, s bankom ili bez nje, i svi koji su te godine u timu, pa i oni čiji račun više nije aktivan. */
const isCandidate = (executor: DbExecutor, year: number) =>
  and(canHaveAccess, or(isActiveAccount, isInTeam(executor, year)));

export interface PeoplePage {
  people: PersonRow[];
  total: number;
}

/** Samo osobe koje su te godine u nekoj banci. */
export function findBankPeoplePage(executor: DbExecutor, query: BankPeopleListQuery): Promise<PeoplePage> {
  const { year, bank, teamRole } = query;
  return findPeoplePage(executor, query, and(canHaveAccess, isInTeam(executor, year, { bankId: bank, teamRole })));
}

export function findTeamCandidatesPage(executor: DbExecutor, query: TeamCandidatesQuery): Promise<PeoplePage> {
  return findPeoplePage(executor, query, isCandidate(executor, query.year));
}

async function findPeoplePage(
  executor: DbExecutor,
  { page, pageSize, q }: Pick<BankPeopleListQuery, "page" | "pageSize" | "q">,
  condition: SQL | undefined,
): Promise<PeoplePage> {
  const where = and(condition, q ? matchesPerson(q) : undefined);
  const [people, total] = await Promise.all([
    executor
      .select(listColumns)
      .from(users)
      .where(where)
      .orderBy(users.lastName, users.firstName, users.id)
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    executor.$count(users, where),
  ]);
  return { people, total };
}

/** I osoba bez banke: panel ostaje otvoren kad joj se ukloni zadnja. */
export async function findBankPerson(executor: DbExecutor, userId: number, year: number): Promise<PersonRow | undefined> {
  const [person] = await executor
    .select(listColumns)
    .from(users)
    .where(and(eq(users.id, userId), isCandidate(executor, year)));
  return person;
}

export async function findBankOptions(executor: DbExecutor, year: number): Promise<BankOption[]> {
  return executor
    .select({ id: banks.id, place: banks.place, status: banks.status })
    .from(banks)
    .innerJoin(bankYears, and(eq(bankYears.bankId, banks.id), eq(bankYears.year, year)))
    .orderBy(banks.place, banks.id);
}

/**
 * Zaključava osobe do kraja transakcije, kao `lockAccount` za jednu. Uvijek istim redom, da se dvije
 * grupne izmjene ne blokiraju međusobno. Obrisane osobe i system admin se ne vraćaju.
 */
export async function lockPeople(
  tx: Transaction,
  userIds: readonly number[],
): Promise<{ id: number; isActive: boolean }[]> {
  return tx
    .select({ id: users.id, isActive: isActiveAccount })
    .from(users)
    .where(and(inArray(users.id, [...userIds]), canHaveAccess))
    .orderBy(users.id)
    .for("no key update");
}
