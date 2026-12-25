import { and, eq, sql } from "drizzle-orm";
import { authCodes } from "@shared/schema/index";
import type { AuthCodePurpose } from "@shared/constants/authCode.const";
import type { DbExecutor, Transaction } from "../../db/client";
import { minutesInterval } from "../../db/interval";

interface StoredAuthCode {
  id: number;
  codeHash: string;
  failedAttempts: number;
  isExpired: boolean;
}

/** Novi kod zamjenjuje stari iste namjene. */
export async function upsertAuthCode(
  executor: DbExecutor,
  code: { userId: number; purpose: AuthCodePurpose; codeHash: string; ttlMinutes: number },
): Promise<void> {
  const fresh = {
    codeHash: code.codeHash,
    failedAttempts: 0,
    createdAt: sql`now()`,
    expiresAt: sql`now() + ${minutesInterval(code.ttlMinutes)}`,
  };
  await executor
    .insert(authCodes)
    .values({ userId: code.userId, purpose: code.purpose, ...fresh })
    .onConflictDoUpdate({ target: [authCodes.userId, authCodes.purpose], set: fresh });
}

const selectAuthCode = (executor: DbExecutor, userId: number, purpose: AuthCodePurpose) =>
  executor
    .select({
      id: authCodes.id,
      codeHash: authCodes.codeHash,
      failedAttempts: authCodes.failedAttempts,
      isExpired: sql<boolean>`${authCodes.expiresAt} <= now()`,
    })
    .from(authCodes)
    .where(and(eq(authCodes.userId, userId), eq(authCodes.purpose, purpose)));

export async function findAuthCode(
  executor: DbExecutor,
  userId: number,
  purpose: AuthCodePurpose,
): Promise<StoredAuthCode | undefined> {
  const [code] = await selectAuthCode(executor, userId, purpose);
  return code;
}

/** Zaključan red: istovremeni unosi se broje jedan po jedan. */
export async function lockAuthCode(
  tx: Transaction,
  userId: number,
  purpose: AuthCodePurpose,
): Promise<StoredAuthCode | undefined> {
  const [code] = await selectAuthCode(tx, userId, purpose).for("update");
  return code;
}

/** Poslije nove lozinke nijedan raniji kod osobe ne smije važiti. */
export async function deleteUserAuthCodes(executor: DbExecutor, userId: number): Promise<void> {
  await executor.delete(authCodes).where(eq(authCodes.userId, userId));
}

export async function setFailedAttempts(executor: DbExecutor, id: number, failedAttempts: number): Promise<void> {
  await executor.update(authCodes).set({ failedAttempts }).where(eq(authCodes.id, id));
}

export async function deleteAuthCode(executor: DbExecutor, id: number): Promise<void> {
  await executor.delete(authCodes).where(eq(authCodes.id, id));
}
