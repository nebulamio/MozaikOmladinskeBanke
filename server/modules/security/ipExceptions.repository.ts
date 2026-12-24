import { and, asc, eq, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { isNotDeleted } from "@shared/schema/audit";
import { ipExceptions, users } from "@shared/schema/index";
import type { AddedListQuery, IpExceptionInput } from "@shared/validation/security.schema";
import type { DbExecutor, Transaction } from "../../db/client";
import { isWithinDays } from "../../db/dateRange";
import { containsText } from "../../db/search";

const creator = alias(users, "creator");
const isCurrent = isNotDeleted(ipExceptions.deletedAt);

export async function findExceptionsPage(executor: DbExecutor, { q, createdFrom, createdTo, page, pageSize }: AddedListQuery) {
  const where = and(
    isCurrent,
    q ? or(containsText(sql`${ipExceptions.range}::text`, q), containsText(ipExceptions.description, q)) : undefined,
    isWithinDays(ipExceptions.createdAt, createdFrom, createdTo),
  );
  const [rows, total] = await Promise.all([
    executor
      .select({
        id: ipExceptions.id,
        range: ipExceptions.range,
        description: ipExceptions.description,
        createdAt: ipExceptions.createdAt,
        createdBy: { firstName: creator.firstName, lastName: creator.lastName },
      })
      .from(ipExceptions)
      .leftJoin(creator, eq(creator.id, ipExceptions.createdBy))
      .where(where)
      .orderBy(asc(ipExceptions.range))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    executor.$count(ipExceptions, where),
  ]);
  return { rows, total };
}

export async function countExceptions(executor: DbExecutor): Promise<number> {
  return executor.$count(ipExceptions, isCurrent);
}

export async function insertException(tx: Transaction, input: IpExceptionInput, actorId: number): Promise<void> {
  await tx.insert(ipExceptions).values({ ...input, createdBy: actorId, updatedBy: actorId });
}

export async function lockException(tx: Transaction, id: number): Promise<{ range: string } | undefined> {
  const [exception] = await tx
    .select({ range: ipExceptions.range })
    .from(ipExceptions)
    .where(and(eq(ipExceptions.id, id), isCurrent))
    .for("update");
  return exception;
}

export async function updateException(tx: Transaction, id: number, input: IpExceptionInput, actorId: number): Promise<void> {
  await tx
    .update(ipExceptions)
    .set({ ...input, updatedBy: actorId })
    .where(eq(ipExceptions.id, id));
}

export async function deleteException(tx: Transaction, id: number, actorId: number): Promise<void> {
  await tx
    .update(ipExceptions)
    .set({ deletedAt: sql`now()`, deletedBy: actorId })
    .where(eq(ipExceptions.id, id));
}
