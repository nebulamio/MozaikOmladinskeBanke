import { eq } from "drizzle-orm";
import { activityLog } from "@shared/schema/index";
import type { ActivityAction } from "@shared/constants/activityLog.const";
import type { DbExecutor, Transaction } from "../db/client";
import type { RequestContext } from "../lib/requestContext";

export async function insertActivity(
  executor: DbExecutor,
  entry: { userId: number; action: ActivityAction; context: RequestContext },
): Promise<void> {
  await executor.insert(activityLog).values({ userId: entry.userId, action: entry.action, ...entry.context });
}

/** Poslije brisanja računa: zapisi ostaju, ali bez adrese i uređaja osobe. */
export async function anonymiseUserActivity(tx: Transaction, userId: number): Promise<void> {
  await tx.update(activityLog).set({ ip: null, userAgent: null }).where(eq(activityLog.userId, userId));
}
