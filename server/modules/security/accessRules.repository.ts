import { and, eq, gt, isNull, or, sql } from "drizzle-orm";
import { isNotDeleted } from "@shared/schema/audit";
import { allowedCountries, ipBlocks, ipExceptions } from "@shared/schema/index";
import type { DbExecutor } from "../../db/client";

/** Blokada koja trenutno važi: nije uklonjena ni istekla. */
export const isActiveBlock = and(
  isNotDeleted(ipBlocks.deletedAt),
  or(isNull(ipBlocks.expiresAt), gt(ipBlocks.expiresAt, sql`now()`)),
);

export async function findActiveBlockRanges(executor: DbExecutor) {
  return executor
    .select({ id: ipBlocks.id, range: ipBlocks.range, expiresAt: ipBlocks.expiresAt })
    .from(ipBlocks)
    .where(isActiveBlock);
}

export async function findExceptionRanges(executor: DbExecutor) {
  return executor.select({ range: ipExceptions.range }).from(ipExceptions).where(isNotDeleted(ipExceptions.deletedAt));
}

export async function findAllowedCountryCodes(executor: DbExecutor): Promise<string[]> {
  const rows = await executor
    .select({ code: allowedCountries.code })
    .from(allowedCountries)
    .where(isNotDeleted(allowedCountries.deletedAt));
  return rows.map(({ code }) => code);
}

export async function increaseHitCount(executor: DbExecutor, blockId: number): Promise<void> {
  await executor
    .update(ipBlocks)
    // Brojač nije izmjena blokade, pa vrijeme zadnje izmjene ostaje.
    .set({ hitCount: sql`${ipBlocks.hitCount} + 1`, updatedAt: sql`${ipBlocks.updatedAt}` })
    .where(eq(ipBlocks.id, blockId));
}
