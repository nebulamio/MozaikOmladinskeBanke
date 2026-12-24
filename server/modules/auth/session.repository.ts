import { and, desc, eq, ne, notInArray, sql } from "drizzle-orm";
import { users, userSessions } from "@shared/schema/index";
import { SESSION_IDLE_TTL_DAYS, SESSION_TOUCH_INTERVAL_MINUTES } from "@shared/constants/session.const";
import { db, type DbExecutor } from "../../db/client";
import { daysInterval, minutesInterval } from "../../db/interval";
import { mustCompleteProfile } from "./user.repository";

/** Apsolutni rok ili neaktivnost; isto pravilo koriste provjera zahtjeva i čišćenje. */
export const isSessionExpired = sql<boolean>`(${userSessions.expiresAt} <= now()
  OR ${userSessions.lastSeenAt} <= now() - ${daysInterval(SESSION_IDLE_TTL_DAYS)})`;

export async function insertSession(
  executor: DbExecutor,
  session: { userId: number; tokenHash: string; ttlDays: number },
): Promise<void> {
  await executor.insert(userSessions).values({
    userId: session.userId,
    tokenHash: session.tokenHash,
    expiresAt: sql`now() + ${daysInterval(session.ttlDays)}`,
  });
}

export async function deleteOldestSessions(executor: DbExecutor, userId: number, keep: number): Promise<void> {
  const newest = executor
    .select({ id: userSessions.id })
    .from(userSessions)
    .where(eq(userSessions.userId, userId))
    .orderBy(desc(userSessions.createdAt), desc(userSessions.id))
    .limit(keep);
  await executor
    .delete(userSessions)
    .where(and(eq(userSessions.userId, userId), notInArray(userSessions.id, newest)));
}

/** Jedan upit po zahtjevu: sesija i stanje osobe. */
export async function findSessionWithUser(tokenHash: string) {
  const [row] = await db
    .select({
      sessionId: userSessions.id,
      isExpired: isSessionExpired,
      needsTouch: sql<boolean>`${userSessions.lastSeenAt} < now() - ${minutesInterval(SESSION_TOUCH_INTERVAL_MINUTES)}`,
      status: users.status,
      deletedAt: users.deletedAt,
      user: {
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        mustCompleteProfile,
      },
    })
    .from(userSessions)
    .innerJoin(users, eq(users.id, userSessions.userId))
    .where(eq(userSessions.tokenHash, tokenHash));
  return row;
}

export async function touchSession(sessionId: number): Promise<void> {
  await db
    .update(userSessions)
    .set({ lastSeenAt: sql`now()` })
    .where(eq(userSessions.id, sessionId));
}

export async function deleteSession(executor: DbExecutor, sessionId: number): Promise<void> {
  await executor.delete(userSessions).where(eq(userSessions.id, sessionId));
}

/** Vraća vlasnika obrisane sesije, bez obzira na stanje njegovog računa. */
export async function deleteSessionByToken(executor: DbExecutor, tokenHash: string): Promise<number | undefined> {
  const [deleted] = await executor
    .delete(userSessions)
    .where(eq(userSessions.tokenHash, tokenHash))
    .returning({ userId: userSessions.userId });
  return deleted?.userId;
}

export async function deleteUserSessions(executor: DbExecutor, userId: number): Promise<void> {
  await executor.delete(userSessions).where(eq(userSessions.userId, userId));
}

export async function deleteOtherUserSessions(executor: DbExecutor, userId: number, keptSessionId: number): Promise<void> {
  await executor.delete(userSessions).where(and(eq(userSessions.userId, userId), ne(userSessions.id, keptSessionId)));
}
