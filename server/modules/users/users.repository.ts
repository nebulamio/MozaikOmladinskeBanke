import { and, desc, eq, sql, type SQL } from "drizzle-orm";
import { APP_TIME_ZONE } from "@shared/constants/timeZone.const";
import { ACCOUNT_STATE, USER_STATUS, type AccountState, type UserStatus } from "@shared/constants/user.const";
import { isNotDeleted } from "@shared/schema/audit";
import { userProfiles, users } from "@shared/schema/index";
import type { UserListQuery } from "@shared/validation/access.schema";
import type { DbExecutor, Transaction } from "../../db/client";
import { holdsPackage, matchesPerson } from "../access/people.repository";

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
  createdAt: users.createdAt,
};

/** Trenutak u kojem u zoni aplikacije počinje dan `date` pomjeren za `addDays`. */
function startOfDay(date: string, addDays = 0): SQL {
  return sql`((${date}::date + ${addDays}::integer)::timestamp AT TIME ZONE ${APP_TIME_ZONE})`;
}

function matchesFilters(
  executor: DbExecutor,
  { q, state, packageId, registeredFrom, registeredTo }: UserListQuery,
): SQL | undefined {
  return and(
    isNotDeleted(users.deletedAt),
    q ? matchesPerson(q) : undefined,
    state && eq(accountState, state),
    packageId === undefined ? undefined : holdsPackage(executor, packageId),
    registeredFrom ? sql`${users.createdAt} >= ${startOfDay(registeredFrom)}` : undefined,
    registeredTo ? sql`${users.createdAt} < ${startOfDay(registeredTo, 1)}` : undefined,
  );
}

export async function findUsersPage(executor: DbExecutor, query: UserListQuery) {
  const where = matchesFilters(executor, query);
  const [rows, total] = await Promise.all([
    executor
      .select(listColumns)
      .from(users)
      .where(where)
      .orderBy(desc(users.createdAt), desc(users.id))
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
      lastLoginAt: users.lastLoginAt,
      profile: {
        phone: userProfiles.phone,
        city: userProfiles.city,
        birthDate: userProfiles.birthDate,
        gender: userProfiles.gender,
      },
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
