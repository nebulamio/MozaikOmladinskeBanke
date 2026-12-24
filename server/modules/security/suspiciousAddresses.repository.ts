import { and, count, desc, eq, gt, inArray, isNotNull, sql, type SQL } from "drizzle-orm";
import {
  FAILED_ATTEMPT_TYPES,
  SUSPICIOUS_ADDRESS_STATUS,
  type FailedAttemptType,
  type SuspiciousAddressStatus,
} from "@shared/constants/ipAccess.const";
import { SECURITY_EVENT_TYPE, SECURITY_STATS_DAYS } from "@shared/constants/securityEvent.const";
import { isNotDeleted } from "@shared/schema/audit";
import { ipBlocks, ipExceptions, securityEvents } from "@shared/schema/index";
import { IPV6_CLIENT_PREFIX } from "@shared/security/ipRange";
import type { SuspiciousAddressListQuery } from "@shared/validation/security.schema";
import type { DbExecutor } from "../../db/client";
import { countWhere } from "../../db/countWhere";
import { isWithinDays } from "../../db/dateRange";
import { daysInterval } from "../../db/interval";
import { containsText } from "../../db/search";
import { isActiveBlock } from "./accessRules.repository";

/** IPv6 adrese iz iste mreže IPV6_CLIENT_PREFIX su jedan red, jer ih jedan posjetilac mijenja po volji i blokiraju se zajedno. */
const source = sql<string>`CASE family(${securityEvents.ip})
  WHEN 6 THEN network(set_masklen(${securityEvents.ip}, ${sql.raw(String(IPV6_CLIENT_PREFIX))})) ELSE ${securityEvents.ip}::cidr END`;

/** Izuzetak ima prednost, kao i kad zahtjev stigne. */
const statusOf = (range: SQL) => sql<SuspiciousAddressStatus>`CASE
  WHEN EXISTS (SELECT 1 FROM ${ipExceptions} WHERE ${isNotDeleted(ipExceptions.deletedAt)} AND ${range} <<= ${ipExceptions.range})
    THEN ${SUSPICIOUS_ADDRESS_STATUS.EXCEPTED}
  WHEN EXISTS (SELECT 1 FROM ${ipBlocks} WHERE ${isActiveBlock} AND ${range} <<= ${ipBlocks.range})
    THEN ${SUSPICIOUS_ADDRESS_STATUS.BLOCKED}
  ELSE ${SUSPICIOUS_ADDRESS_STATUS.OPEN} END`;

/** Adrese s neuspjelim pokušajima u zadnjih SECURITY_STATS_DAYS dana, s najviše pokušaja prvo. */
export async function findSuspiciousAddressesPage(executor: DbExecutor, query: SuspiciousAddressListQuery) {
  const { q, status, type, lastFrom, lastTo, page, pageSize } = query;
  // Drizzle ovdje ispisuje kolone bez imena tabele: da se zove `range`, u `statusOf` bi značila kolonu blokade i izuzetka.
  const attempts = executor
    .select({ range: source.as("source_range"), type: securityEvents.type, createdAt: securityEvents.createdAt })
    .from(securityEvents)
    .where(
      and(
        inArray(securityEvents.type, [...FAILED_ATTEMPT_TYPES]),
        gt(securityEvents.createdAt, sql`now() - ${daysInterval(SECURITY_STATS_DAYS)}`),
        isNotNull(securityEvents.ip),
      ),
    )
    .as("attempts");
  const lastAt = sql`max(${attempts.createdAt})`;
  const countOf = (wanted: FailedAttemptType) => countWhere(eq(attempts.type, wanted));
  const addresses = executor
    .select({
      range: sql<string>`${attempts.range}::text`.as("address"),
      failedLogins: countOf(SECURITY_EVENT_TYPE.LOGIN_FAILED).as("failed_logins"),
      blockedRegistrations: countOf(SECURITY_EVENT_TYPE.REGISTRATION_BLOCKED).as("blocked_registrations"),
      total: count().as("total"),
      lastAt: lastAt.mapWith(securityEvents.createdAt).as("last_at"),
      status: statusOf(sql`${attempts.range}`).as("status"),
    })
    .from(attempts)
    .groupBy(attempts.range)
    .having(
      and(
        q ? containsText(sql`${attempts.range}::text`, q) : undefined,
        type && gt(countOf(type), 0),
        isWithinDays(lastAt, lastFrom, lastTo),
      ),
    )
    .as("addresses");
  const where = status && eq(addresses.status, status);
  const [rows, [counted]] = await Promise.all([
    executor
      .select()
      .from(addresses)
      .where(where)
      .orderBy(desc(addresses.total), desc(addresses.lastAt), addresses.range)
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    executor.select({ total: count() }).from(addresses).where(where),
  ]);
  return { rows, total: counted?.total ?? 0 };
}
