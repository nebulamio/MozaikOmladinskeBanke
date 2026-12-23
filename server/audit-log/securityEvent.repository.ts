import { securityEvents } from "@shared/schema/index";
import type { SecurityEventType } from "@shared/constants/securityEvent.const";
import { db } from "../db/client";
import type { RequestContext } from "../lib/requestContext";

export async function insertSecurityEvent(entry: {
  type: SecurityEventType;
  userId?: number;
  metadata: Record<string, unknown>;
  context: RequestContext;
}): Promise<void> {
  const { context, ...event } = entry;
  await db.insert(securityEvents).values({ ...event, ...context });
}
