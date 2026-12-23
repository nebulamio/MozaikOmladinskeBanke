import { activityLog } from "@shared/schema/index";
import type { ActivityAction } from "@shared/constants/activityLog.const";
import type { DbExecutor } from "../db/client";
import type { RequestContext } from "../lib/requestContext";

export async function insertActivity(
  executor: DbExecutor,
  entry: { userId: number; action: ActivityAction; context: RequestContext },
): Promise<void> {
  await executor.insert(activityLog).values({ userId: entry.userId, action: entry.action, ...entry.context });
}
