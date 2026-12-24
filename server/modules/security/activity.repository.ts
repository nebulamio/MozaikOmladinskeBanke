import { and, count, countDistinct, desc, eq, or, sql, type SQL } from "drizzle-orm";
import { ACTIVITY_ACTION, type ActivityAction } from "@shared/constants/activityLog.const";
import { activityLog, users } from "@shared/schema/index";
import type { ActivityListQuery, ActivityStatsQuery } from "@shared/validation/security.schema";
import type { DbExecutor } from "../../db/client";
import { countWhere } from "../../db/countWhere";
import { isWithinDays } from "../../db/dateRange";
import { containsText } from "../../db/search";
import { matchesPerson, personColumns } from "../access/people.repository";

const isPerson = eq(users.id, activityLog.userId);
const isAction = (action: ActivityAction) => eq(activityLog.action, action);

function matchesPeriodAndSearch({ q, createdFrom, createdTo }: ActivityStatsQuery): SQL | undefined {
  return and(
    q ? or(matchesPerson(q), containsText(sql`host(${activityLog.ip})`, q)) : undefined,
    isWithinDays(activityLog.createdAt, createdFrom, createdTo),
  );
}

export async function findActivityPage(executor: DbExecutor, query: ActivityListQuery) {
  const where = and(matchesPeriodAndSearch(query), query.action && isAction(query.action));
  const [rows, [counted]] = await Promise.all([
    executor
      .select({
        id: activityLog.id,
        person: personColumns,
        action: activityLog.action,
        ip: activityLog.ip,
        userAgent: activityLog.userAgent,
        createdAt: activityLog.createdAt,
      })
      .from(activityLog)
      .innerJoin(users, isPerson)
      .where(where)
      .orderBy(desc(activityLog.createdAt), desc(activityLog.id))
      .limit(query.pageSize)
      .offset((query.page - 1) * query.pageSize),
    executor.select({ total: count() }).from(activityLog).innerJoin(users, isPerson).where(where),
  ]);
  return { rows, total: counted?.total ?? 0 };
}

export async function findActivityStats(executor: DbExecutor, query: ActivityStatsQuery) {
  const [stats] = await executor
    .select({
      signIns: countWhere(isAction(ACTIVITY_ACTION.LOGGED_IN)),
      registrations: countWhere(isAction(ACTIVITY_ACTION.REGISTERED)),
      signOuts: countWhere(isAction(ACTIVITY_ACTION.LOGGED_OUT)),
      uniquePeople: countDistinct(activityLog.userId),
    })
    .from(activityLog)
    .innerJoin(users, isPerson)
    .where(matchesPeriodAndSearch(query));
  if (!stats) throw new Error("Activity stats returned no row");
  return stats;
}
