import { and, asc, desc, eq, exists, gte, lte, sql, type SQL } from "drizzle-orm";
import {
  ACCOUNT_STATE,
  DEFAULT_USER_SORT,
  USER_SORT,
  USER_STATUS,
  type AccountState,
  type UserSort,
  type UserStatus,
} from "@shared/constants/user.const";
import { isNotDeleted } from "@shared/schema/audit";
import { userProfiles, users } from "@shared/schema/index";
import type { UserListQuery } from "@shared/validation/user.schema";
import type { DbExecutor, Transaction } from "../../db/client";
import { isWithinDays } from "../../db/dateRange";
import { matchesPerson } from "../access/people.repository";
import { personalDataColumns } from "../auth/user.repository";

/** Isti izraz za prikaz i filter, da se lista i filter ne mogu razići. */
const accountState = sql<AccountState>`CASE
  WHEN ${users.status} = ${USER_STATUS.SUSPENDED} THEN ${ACCOUNT_STATE.SUSPENDED}
  WHEN ${users.emailVerifiedAt} IS NULL THEN ${ACCOUNT_STATE.UNVERIFIED}
  ELSE ${ACCOUNT_STATE.ACTIVE}
END`;

const listColumns = {
  id: users.id,
  email: users.email,
  firstName: users.firstName,
  lastName: users.lastName,
  state: accountState,
  isSystemAdmin: users.isSystemAdmin,
  gender: userProfiles.gender,
  birthDate: userProfiles.birthDate,
  createdAt: users.createdAt,
  lastLoginAt: users.lastLoginAt,
};

/** ID na kraju drži redoslijed stalnim između stranica. */
const ORDER_BY = {
  [USER_SORT.REGISTERED_NEWEST]: [desc(users.createdAt), desc(users.id)],
  [USER_SORT.REGISTERED_OLDEST]: [asc(users.createdAt), asc(users.id)],
} satisfies Record<UserSort, SQL[]>;

/** Spol i datum rođenja su u ličnim podacima, pa račun bez njih ne prolazi ove filtere. */
function matchesProfile(
  executor: DbExecutor,
  { gender, bornFrom, bornTo }: Pick<UserListQuery, "gender" | "bornFrom" | "bornTo">,
): SQL | undefined {
  if (gender === undefined && bornFrom === undefined && bornTo === undefined) return undefined;
  return exists(
    executor
      .select({ one: sql`1` })
      .from(userProfiles)
      .where(
        and(
          eq(userProfiles.userId, users.id),
          gender && eq(userProfiles.gender, gender),
          bornFrom === undefined ? undefined : gte(userProfiles.birthDate, bornFrom),
          bornTo === undefined ? undefined : lte(userProfiles.birthDate, bornTo),
        ),
      ),
  );
}

function matchesFilters(executor: DbExecutor, query: UserListQuery): SQL | undefined {
  const { q, state, registeredFrom, registeredTo } = query;
  return and(
    isNotDeleted(users.deletedAt),
    q ? matchesPerson(q) : undefined,
    state && eq(accountState, state),
    matchesProfile(executor, query),
    isWithinDays(users.createdAt, registeredFrom, registeredTo),
  );
}

export async function findUsersPage(executor: DbExecutor, query: UserListQuery) {
  const where = matchesFilters(executor, query);
  const [rows, total] = await Promise.all([
    executor
      .select(listColumns)
      .from(users)
      .leftJoin(userProfiles, eq(userProfiles.userId, users.id))
      .where(where)
      .orderBy(...ORDER_BY[query.sort ?? DEFAULT_USER_SORT])
      .limit(query.pageSize)
      .offset((query.page - 1) * query.pageSize),
    executor.$count(users, where),
  ]);
  return { rows, total };
}

export async function findUserDetails(executor: DbExecutor, userId: number) {
  const [row] = await executor
    .select({
      ...listColumns,
      profile: personalDataColumns,
    })
    .from(users)
    .leftJoin(userProfiles, eq(userProfiles.userId, users.id))
    .where(and(eq(users.id, userId), isNotDeleted(users.deletedAt)));
  return row;
}

export async function updateUserStatus(
  tx: Transaction,
  userId: number,
  change: { status: UserStatus; updatedBy: number },
): Promise<void> {
  await tx.update(users).set(change).where(eq(users.id, userId));
}

type AccountData = Pick<typeof users.$inferInsert, "email" | "firstName" | "lastName">;
type PersonalData = Pick<typeof userProfiles.$inferInsert, "phone" | "city" | "birthDate" | "gender">;

/** Zaključan red s podacima koje izmjena mijenja; `personal` je `null` za račun bez ličnih podataka. */
export async function lockUserData(tx: Transaction, userId: number) {
  const [account] = await tx
    .select({
      email: users.email,
      firstName: users.firstName,
      lastName: users.lastName,
      emailVerifiedAt: users.emailVerifiedAt,
    })
    .from(users)
    .where(and(eq(users.id, userId), isNotDeleted(users.deletedAt)))
    .for("no key update");
  if (!account) return undefined;
  const [personal] = await tx.select(personalDataColumns).from(userProfiles).where(eq(userProfiles.userId, userId));
  return { ...account, personal: personal ?? null };
}

export async function updateAccountData(
  tx: Transaction,
  userId: number,
  change: Partial<AccountData> & { updatedBy: number },
): Promise<void> {
  await tx.update(users).set(change).where(eq(users.id, userId));
}

export async function updatePersonalData(
  tx: Transaction,
  userId: number,
  change: PersonalData & { updatedBy: number },
): Promise<void> {
  await tx.update(userProfiles).set(change).where(eq(userProfiles.userId, userId));
}

export async function userExists(executor: DbExecutor, userId: number): Promise<boolean> {
  return (await executor.$count(users, and(eq(users.id, userId), isNotDeleted(users.deletedAt)))) > 0;
}
