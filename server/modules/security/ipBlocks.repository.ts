import { and, count, desc, eq, inArray, isNotNull, isNull, lte, or, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import {
  FAILED_ATTEMPT_TYPES,
  IP_BLOCK_DURATION_HOURS,
  IP_BLOCK_TERM,
  type IpBlockDuration,
} from "@shared/constants/ipAccess.const";
import { isNotDeleted } from "@shared/schema/audit";
import { ipBlocks, securityEvents, users } from "@shared/schema/index";
import type { IpBlockListQuery } from "@shared/validation/security.schema";
import type { DbExecutor, Transaction } from "../../db/client";
import { isWithinDays } from "../../db/dateRange";
import { hoursInterval, minutesInterval } from "../../db/interval";
import { containsText } from "../../db/search";
import { isActiveBlock } from "./accessRules.repository";

const creator = alias(users, "creator");

const TERM_CONDITION: Record<NonNullable<IpBlockListQuery["term"]>, SQL> = {
  [IP_BLOCK_TERM.TEMPORARY]: isNotNull(ipBlocks.expiresAt),
  [IP_BLOCK_TERM.PERMANENT]: isNull(ipBlocks.expiresAt),
};

function matchesFilters({ q, source, term, createdFrom, createdTo }: IpBlockListQuery): SQL | undefined {
  return and(
    isActiveBlock,
    q ? or(containsText(sql`${ipBlocks.range}::text`, q), containsText(ipBlocks.reason, q)) : undefined,
    source && eq(ipBlocks.source, source),
    term && TERM_CONDITION[term],
    isWithinDays(ipBlocks.createdAt, createdFrom, createdTo),
  );
}

export async function findBlocksPage(executor: DbExecutor, query: IpBlockListQuery) {
  const where = matchesFilters(query);
  const [rows, [counted]] = await Promise.all([
    executor
      .select({
        id: ipBlocks.id,
        range: ipBlocks.range,
        reason: ipBlocks.reason,
        source: ipBlocks.source,
        expiresAt: ipBlocks.expiresAt,
        hitCount: ipBlocks.hitCount,
        createdAt: ipBlocks.createdAt,
        createdBy: { firstName: creator.firstName, lastName: creator.lastName },
      })
      .from(ipBlocks)
      .leftJoin(creator, eq(creator.id, ipBlocks.createdBy))
      .where(where)
      .orderBy(desc(ipBlocks.createdAt), desc(ipBlocks.id))
      .limit(query.pageSize)
      .offset((query.page - 1) * query.pageSize),
    executor.select({ total: count() }).from(ipBlocks).where(where),
  ]);
  return { rows, total: counted?.total ?? 0 };
}

export async function countActiveBlocks(executor: DbExecutor): Promise<number> {
  return executor.$count(ipBlocks, isActiveBlock);
}

const expiresAfter = (hours: number | null) => (hours === null ? null : sql`now() + ${hoursInterval(hours)}`);

export const expiryOf = (duration: IpBlockDuration) => expiresAfter(IP_BLOCK_DURATION_HOURS[duration]);

/** Istekla blokada istog opsega ustupa mjesto novoj, a red ostaje kao trag. */
export async function retireExpiredBlock(tx: Transaction, range: string): Promise<void> {
  await tx
    .update(ipBlocks)
    .set({ deletedAt: sql`now()` })
    .where(and(eq(ipBlocks.range, range), isNotDeleted(ipBlocks.deletedAt), lte(ipBlocks.expiresAt, sql`now()`)));
}

type NewBlock = Pick<typeof ipBlocks.$inferInsert, "range" | "source">;

/** `false`: opseg je već blokiran, npr. ručno. */
export async function insertAutoBlock(tx: Transaction, block: NewBlock, hours: number): Promise<boolean> {
  const inserted = await tx
    .insert(ipBlocks)
    .values({ ...block, expiresAt: expiresAfter(hours) })
    .onConflictDoNothing()
    .returning({ id: ipBlocks.id });
  return inserted.length > 0;
}

/**
 * Neuspjeli pokušaji s opsega u zadnjih `minutes` minuta. Poslije uklonjene blokade broje se samo noviji, da jedna nova
 * greška ne vrati blokadu koju je system admin uklonio.
 */
export async function countRecentFailedAttempts(executor: DbExecutor, range: string, minutes: number): Promise<number> {
  const lastRemoval = executor
    .select({ at: sql`max(${ipBlocks.deletedAt})` })
    .from(ipBlocks)
    // I blokada proširena na veći opseg pa uklonjena.
    .where(sql`${ipBlocks.range} >>= ${range}::cidr`);
  const [row] = await executor
    .select({ attempts: count() })
    .from(securityEvents)
    .where(
      and(
        inArray(securityEvents.type, [...FAILED_ATTEMPT_TYPES]),
        sql`${securityEvents.createdAt} > greatest(now() - ${minutesInterval(minutes)}, (${lastRemoval}))`,
        sql`${securityEvents.ip} <<= ${range}::cidr`,
      ),
    );
  return row?.attempts ?? 0;
}

interface BlockChange {
  range: string;
  reason: string;
  source: typeof ipBlocks.$inferInsert["source"];
  /** Izostavljen: rok ostaje kakav jeste. */
  expiresAt?: ReturnType<typeof expiryOf>;
}

export async function insertBlock(tx: Transaction, block: BlockChange, actorId: number): Promise<void> {
  await tx.insert(ipBlocks).values({ ...block, createdBy: actorId, updatedBy: actorId });
}

/** Zaključava aktivnu blokadu do kraja transakcije; uklonjena ili istekla se ne mijenja. */
export async function lockActiveBlock(tx: Transaction, id: number): Promise<{ range: string } | undefined> {
  const [block] = await tx
    .select({ range: ipBlocks.range })
    .from(ipBlocks)
    .where(and(eq(ipBlocks.id, id), isActiveBlock))
    .for("update");
  return block;
}

export async function updateBlock(tx: Transaction, id: number, change: BlockChange, actorId: number): Promise<void> {
  await tx
    .update(ipBlocks)
    .set({ ...change, updatedBy: actorId })
    .where(eq(ipBlocks.id, id));
}

export async function deleteBlock(tx: Transaction, id: number, actorId: number): Promise<void> {
  await tx
    .update(ipBlocks)
    .set({ deletedAt: sql`now()`, deletedBy: actorId })
    .where(eq(ipBlocks.id, id));
}
