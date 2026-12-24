import type { ListResponse } from "@shared/api/listContract";
import type { ActivityListItem, ActivityStats } from "@shared/api/securityContract";
import type { ActivityListQuery, ActivityStatsQuery } from "@shared/validation/security.schema";
import { db } from "../../db/client";
import { findActivityPage, findActivityStats } from "./activity.repository";
import { countryOfIp } from "./ipCountry";

export async function listActivity(query: ActivityListQuery): Promise<ListResponse<ActivityListItem>> {
  const { rows, total } = await findActivityPage(db, query);
  const items = rows.map((row) => ({
    ...row,
    countryCode: countryOfIp(row.ip),
    createdAt: row.createdAt.toISOString(),
  }));
  return { items, total, page: query.page, pageSize: query.pageSize };
}

export function getActivityStats(query: ActivityStatsQuery): Promise<ActivityStats> {
  return findActivityStats(db, query);
}
