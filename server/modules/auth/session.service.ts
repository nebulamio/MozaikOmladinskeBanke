import { createHash, randomBytes } from "node:crypto";
import type { CurrentUser } from "@shared/api/authContract";
import { ACTIVITY_ACTION } from "@shared/constants/activityLog.const";
import {
  MAX_SESSIONS_PER_USER,
  SESSION_ABSOLUTE_TTL_DAYS,
  SESSION_TOKEN_BYTES,
} from "@shared/constants/session.const";
import { USER_STATUS } from "@shared/constants/user.const";
import { insertActivity } from "../../audit-log/activityLog.repository";
import { db, type Transaction } from "../../db/client";
import type { RequestContext } from "../../lib/requestContext";
import {
  deleteOldestSessions,
  deleteSession,
  deleteSessionByToken,
  findSessionWithUser,
  insertSession,
  touchSession,
} from "./session.repository";
import { touchLastLogin } from "./user.repository";

export interface AuthenticatedSession {
  user: CurrentUser;
  /** Sesija zahtjeva; promjena lozinke gasi sve ostale. */
  sessionId: number;
}

/** Token ima 256 nasumičnih bita, pa je običan SHA-256 dovoljan. */
function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("base64url");
}

/** Nova sesija pri svakoj prijavi; pozivalac prije toga zaključa račun, pa granica broja sesija važi. */
export async function startSession(tx: Transaction, userId: number, context: RequestContext): Promise<string> {
  const token = randomBytes(SESSION_TOKEN_BYTES).toString("base64url");
  await insertSession(tx, { userId, tokenHash: hashToken(token), ttlDays: SESSION_ABSOLUTE_TTL_DAYS });
  await deleteOldestSessions(tx, userId, MAX_SESSIONS_PER_USER);
  await touchLastLogin(tx, userId);
  await insertActivity(tx, { userId, action: ACTIVITY_ACTION.LOGGED_IN, context });
  return token;
}

export async function authenticate(token: string): Promise<AuthenticatedSession | null> {
  const found = await findSessionWithUser(hashToken(token));
  if (!found) return null;
  if (found.isExpired) {
    await deleteSession(db, found.sessionId);
    return null;
  }
  if (found.deletedAt !== null || found.status !== USER_STATUS.ACTIVE) return null;

  if (found.needsTouch) await touchSession(found.sessionId);
  return { user: found.user, sessionId: found.sessionId };
}

/** Radi i za suspendovan račun: sesija iz koje se osoba odjavila ne smije ponovo proraditi. */
export async function endSession(token: string, context: RequestContext): Promise<void> {
  await db.transaction(async (tx) => {
    const userId = await deleteSessionByToken(tx, hashToken(token));
    if (userId !== undefined) await insertActivity(tx, { userId, action: ACTIVITY_ACTION.LOGGED_OUT, context });
  });
}
