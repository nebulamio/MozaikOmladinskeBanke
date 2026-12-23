import { and, eq, exists, isNotNull, not, or, sql, type SQL } from "drizzle-orm";
import type { BankOption, BankPerson } from "@shared/api/bankContract";
import type { TeamRole } from "@shared/constants/teamRole.const";
import { USER_STATUS } from "@shared/constants/user.const";
import { bankTeam, bankYears, banks, users } from "@shared/schema/index";
import { NO_BANK, type BankPeopleListQuery } from "@shared/validation/bankTeam.schema";
import type { DbExecutor } from "../../../db/client";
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

/** Aktivne osobe i svi koji su te godine u timu, pa i oni čiji račun više nije aktivan. */
const isShown = (executor: DbExecutor, year: number) =>
  and(canHaveAccess, or(isActiveAccount, isInTeam(executor, year)));

export async function findBankPeoplePage(
  executor: DbExecutor,
  { page, pageSize, q, year, bank, teamRole }: BankPeopleListQuery,
): Promise<{ people: PersonRow[]; total: number }> {
  const bankId = bank === NO_BANK ? undefined : bank;
  const where = and(
    isShown(executor, year),
    q ? matchesPerson(q) : undefined,
    bank === NO_BANK ? not(isInTeam(executor, year)) : undefined,
    bankId === undefined && teamRole === undefined ? undefined : isInTeam(executor, year, { bankId, teamRole }),
  );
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

export async function findBankPerson(executor: DbExecutor, userId: number, year: number): Promise<PersonRow | undefined> {
  const [person] = await executor
    .select(listColumns)
    .from(users)
    .where(and(eq(users.id, userId), isShown(executor, year)));
  return person;
}

export async function findBankOptions(executor: DbExecutor, year: number): Promise<BankOption[]> {
  return executor
    .select({ id: banks.id, place: banks.place, status: banks.status })
    .from(banks)
    .innerJoin(bankYears, and(eq(bankYears.bankId, banks.id), eq(bankYears.year, year)))
    .orderBy(banks.place, banks.id);
}
