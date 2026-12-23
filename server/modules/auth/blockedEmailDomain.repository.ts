import { and, inArray } from "drizzle-orm";
import { blockedEmailDomains } from "@shared/schema/index";
import { isNotDeleted } from "@shared/schema/audit";
import { db } from "../../db/client";

export async function findBlockedDomain(candidates: readonly string[]): Promise<string | undefined> {
  const [blocked] = await db
    .select({ domain: blockedEmailDomains.domain })
    .from(blockedEmailDomains)
    .where(and(inArray(blockedEmailDomains.domain, [...candidates]), isNotDeleted(blockedEmailDomains.deletedAt)))
    .limit(1);
  return blocked?.domain;
}
