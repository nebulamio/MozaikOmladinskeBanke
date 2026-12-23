import { and, inArray, lte, sql, type SQL } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { ACTIVITY_LOG_RETENTION_DAYS } from "@shared/constants/activityLog.const";
import { NOTIFICATION_EMAIL_RETENTION_DAYS } from "@shared/constants/notification.const";
import { SECURITY_EVENT_RETENTION_DAYS } from "@shared/constants/securityEvent.const";
import { activityLog, authCodes, notificationEmails, rateLimitHits, securityEvents, userSessions } from "@shared/schema/index";
import { db } from "../db/client";
import { daysInterval } from "../db/interval";
import { isSessionExpired } from "../modules/auth/session.repository";

/** Proizvoljan, ali stalan broj: sve instance traže isti lock. */
const CLEANUP_LOCK_ID = 7_301_001;

interface CleanupTarget {
  table: PgTable;
  key: PgColumn;
  isExpired: SQL;
}

const olderThanDays = (column: PgColumn, days: number) => lte(column, sql`now() - ${daysInterval(days)}`);
const isPast = (column: PgColumn) => lte(column, sql`now()`);

export const CLEANUP_TARGETS: readonly CleanupTarget[] = [
  { table: userSessions, key: userSessions.id, isExpired: isSessionExpired },
  { table: authCodes, key: authCodes.id, isExpired: isPast(authCodes.expiresAt) },
  { table: rateLimitHits, key: rateLimitHits.key, isExpired: isPast(rateLimitHits.resetAt) },
  {
    table: activityLog,
    key: activityLog.id,
    isExpired: olderThanDays(activityLog.createdAt, ACTIVITY_LOG_RETENTION_DAYS),
  },
  {
    table: securityEvents,
    key: securityEvents.id,
    isExpired: olderThanDays(securityEvents.createdAt, SECURITY_EVENT_RETENTION_DAYS),
  },
  {
    table: notificationEmails,
    key: notificationEmails.id,
    isExpired: olderThanDays(notificationEmails.createdAt, NOTIFICATION_EMAIL_RETENTION_DAYS),
  },
];

/**
 * Jedna serija u svojoj transakciji. Lock traje koliko i transakcija, pa istovremeno briše samo jedna
 * instanca; ako ga drži druga, vraća 0. Uslov stoji i na vanjskom upitu: red obnovljen u međuvremenu ostaje.
 */
export async function deleteExpiredBatch(target: CleanupTarget, batchSize: number): Promise<number> {
  return db.transaction(async (tx) => {
    const lock = await tx.execute<{ acquired: boolean }>(
      sql`SELECT pg_try_advisory_xact_lock(${CLEANUP_LOCK_ID}) AS acquired`,
    );
    if (!lock.rows[0]?.acquired) return 0;
    const batch = tx.select({ key: target.key }).from(target.table).where(target.isExpired).limit(batchSize);
    const deleted = await tx.delete(target.table).where(and(target.isExpired, inArray(target.key, batch)));
    return deleted.rowCount ?? 0;
  });
}
