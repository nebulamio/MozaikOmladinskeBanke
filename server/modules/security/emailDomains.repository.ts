import { and, asc, count, eq, inArray, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { SECURITY_EVENT_TYPE } from "@shared/constants/securityEvent.const";
import { isNotDeleted } from "@shared/schema/audit";
import { blockedEmailDomains, securityEvents, users } from "@shared/schema/index";
import type { AddedListQuery, BlockedEmailDomainInput } from "@shared/validation/security.schema";
import type { DbExecutor, Transaction } from "../../db/client";
import { isWithinDays } from "../../db/dateRange";
import { containsText } from "../../db/search";

const creator = alias(users, "creator");
const isBlocked = isNotDeleted(blockedEmailDomains.deletedAt);

export async function findDomainsPage(executor: DbExecutor, { q, createdFrom, createdTo, page, pageSize }: AddedListQuery) {
  const where = and(
    isBlocked,
    q ? or(containsText(blockedEmailDomains.domain, q), containsText(blockedEmailDomains.reason, q)) : undefined,
    isWithinDays(blockedEmailDomains.createdAt, createdFrom, createdTo),
  );
  const [rows, total] = await Promise.all([
    executor
      .select({
        id: blockedEmailDomains.id,
        domain: blockedEmailDomains.domain,
        reason: blockedEmailDomains.reason,
        createdAt: blockedEmailDomains.createdAt,
        createdBy: { firstName: creator.firstName, lastName: creator.lastName },
      })
      .from(blockedEmailDomains)
      .leftJoin(creator, eq(creator.id, blockedEmailDomains.createdBy))
      .where(where)
      .orderBy(asc(blockedEmailDomains.domain))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    executor.$count(blockedEmailDomains, where),
  ]);
  return { rows, total };
}

export async function countBlockedDomains(executor: DbExecutor): Promise<number> {
  return executor.$count(blockedEmailDomains, isBlocked);
}

/** Prvi blokiran domen među datim, npr. za provjeru emaila pri registraciji. */
export async function findBlockedDomain(executor: DbExecutor, candidates: readonly string[]): Promise<string | undefined> {
  const [blocked] = await executor
    .select({ domain: blockedEmailDomains.domain })
    .from(blockedEmailDomains)
    .where(and(inArray(blockedEmailDomains.domain, [...candidates]), isBlocked))
    .limit(1);
  return blocked?.domain;
}

/** Odbijene registracije po domenu, za domene s jedne stranice liste. */
export async function findRejectedRegistrations(executor: DbExecutor, domains: readonly string[]) {
  if (domains.length === 0) return [];
  const { domain } = securityEvents;
  return executor
    .select({ domain, total: count(), lastAt: sql`max(${securityEvents.createdAt})`.mapWith(securityEvents.createdAt) })
    .from(securityEvents)
    .where(and(eq(securityEvents.type, SECURITY_EVENT_TYPE.REGISTRATION_BLOCKED), inArray(domain, [...domains])))
    .groupBy(domain);
}

export async function insertDomain(tx: Transaction, input: BlockedEmailDomainInput, actorId: number): Promise<void> {
  await tx.insert(blockedEmailDomains).values({ ...input, createdBy: actorId, updatedBy: actorId });
}

export async function deleteDomain(tx: Transaction, id: number, actorId: number): Promise<{ domain: string } | undefined> {
  const [deleted] = await tx
    .update(blockedEmailDomains)
    .set({ deletedAt: sql`now()`, deletedBy: actorId })
    .where(and(eq(blockedEmailDomains.id, id), isBlocked))
    .returning({ domain: blockedEmailDomains.domain });
  return deleted;
}

/** Računi s ovim domenom ili njegovim poddomenom; domen nema znakove koji u `LIKE` imaju posebno značenje. */
export async function countUsersOfDomain(executor: DbExecutor, domain: string): Promise<number> {
  const emailDomain = sql`'.' || split_part(${users.email}, '@', 2)`;
  return executor.$count(users, and(isNotDeleted(users.deletedAt), sql`${emailDomain} LIKE ${`%.${domain}`}`));
}
