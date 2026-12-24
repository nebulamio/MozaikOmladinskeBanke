import { and, count, desc, eq, gt, inArray, isNotNull, notExists, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { SECURITY_EVENT_TYPE, SECURITY_STATS_DAYS } from "@shared/constants/securityEvent.const";
import { isNotDeleted } from "@shared/schema/audit";
import { allowedCountries, securityEvents, users } from "@shared/schema/index";
import type { AddedListQuery, RejectedCountryListQuery } from "@shared/validation/security.schema";
import type { DbExecutor, Transaction } from "../../db/client";
import { isWithinDays } from "../../db/dateRange";
import { daysInterval } from "../../db/interval";
import { COUNTRY_CODES_BY_NAME, findCountryCodes } from "./countrySearch";

const creator = alias(users, "creator");
const isAllowed = isNotDeleted(allowedCountries.deletedAt);
const byName = sql`array_position(${sql.param(COUNTRY_CODES_BY_NAME)}::text[], ${allowedCountries.code}::text)`;

export async function findAllowedCountriesPage(executor: DbExecutor, query: AddedListQuery) {
  const { q, createdFrom, createdTo, page, pageSize } = query;
  const where = and(
    isAllowed,
    q ? inArray(allowedCountries.code, findCountryCodes(q)) : undefined,
    isWithinDays(allowedCountries.createdAt, createdFrom, createdTo),
  );
  const [rows, total] = await Promise.all([
    executor
      .select({
        id: allowedCountries.id,
        code: allowedCountries.code,
        createdAt: allowedCountries.createdAt,
        createdBy: { firstName: creator.firstName, lastName: creator.lastName },
      })
      .from(allowedCountries)
      .leftJoin(creator, eq(creator.id, allowedCountries.createdBy))
      .where(where)
      .orderBy(byName)
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    executor.$count(allowedCountries, where),
  ]);
  return { rows, total };
}

export async function countAllowedCountries(executor: DbExecutor): Promise<number> {
  return executor.$count(allowedCountries, isAllowed);
}

/** Upisuje samo u praznu tabelu: zemlja koju je system admin uklonio se ne vraća. */
export async function insertInitialCountries(tx: Transaction, codes: readonly string[]): Promise<number> {
  if ((await tx.$count(allowedCountries)) > 0) return 0;
  await tx.insert(allowedCountries).values(codes.map((code) => ({ code }))).onConflictDoNothing();
  return codes.length;
}

export async function insertAllowedCountry(tx: Transaction, code: string, actorId: number): Promise<void> {
  await tx.insert(allowedCountries).values({ code, createdBy: actorId });
}

export async function lockAllowedCountry(tx: Transaction, id: number): Promise<{ code: string } | undefined> {
  const [country] = await tx
    .select({ code: allowedCountries.code })
    .from(allowedCountries)
    .where(and(eq(allowedCountries.id, id), isAllowed))
    .for("update");
  return country;
}

export async function deleteAllowedCountry(tx: Transaction, id: number, actorId: number): Promise<void> {
  await tx
    .update(allowedCountries)
    .set({ deletedAt: sql`now()`, deletedBy: actorId })
    .where(eq(allowedCountries.id, id));
}

const lastAt = sql`max(${securityEvents.createdAt})`.mapWith(securityEvents.createdAt);

/** Zemlje iz kojih su zahtjevi odbijeni u zadnjih SECURITY_STATS_DAYS dana, bez onih koje su u međuvremenu dozvoljene. */
export async function findRejectedCountriesPage(executor: DbExecutor, query: RejectedCountryListQuery) {
  const { q, lastFrom, lastTo, page, pageSize } = query;
  const groups = executor
    .select({ code: sql<string>`${securityEvents.countryCode}`.as("code"), attempts: count().as("attempts"), lastAt: lastAt.as("last_at") })
    .from(securityEvents)
    .where(
      and(
        eq(securityEvents.type, SECURITY_EVENT_TYPE.COUNTRY_REJECTED),
        gt(securityEvents.createdAt, sql`now() - ${daysInterval(SECURITY_STATS_DAYS)}`),
        isNotNull(securityEvents.countryCode),
        q ? inArray(securityEvents.countryCode, findCountryCodes(q)) : undefined,
        notExists(executor.select({ one: sql`1` }).from(allowedCountries).where(and(isAllowed, eq(allowedCountries.code, securityEvents.countryCode)))),
      ),
    )
    .groupBy(securityEvents.countryCode)
    .having(isWithinDays(lastAt.getSQL(), lastFrom, lastTo))
    .as("countries");
  const [rows, [counted]] = await Promise.all([
    executor
      .select()
      .from(groups)
      .orderBy(desc(groups.attempts), groups.code)
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    executor.select({ total: count() }).from(groups),
  ]);
  return { rows, total: counted?.total ?? 0 };
}
