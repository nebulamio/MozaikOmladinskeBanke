import { randomInt, timingSafeEqual } from "node:crypto";
import {
  AUTH_CODE_LENGTH,
  AUTH_CODE_MAX_FAILED_ATTEMPTS,
  AUTH_CODE_TTL_MINUTES,
  type AuthCodePurpose,
} from "@shared/constants/authCode.const";
import type { DbExecutor, Transaction } from "../../db/client";
import { HASH_PURPOSE, keyedHash } from "../../security/keyedHash";
import { deleteAuthCode, lockAuthCode, setFailedAttempts, upsertAuthCode } from "./authCode.repository";

export const CODE_CHECK = {
  VALID: "valid",
  INVALID: "invalid",
  ATTEMPTS_EXCEEDED: "attempts_exceeded",
} as const;
type CodeCheck = (typeof CODE_CHECK)[keyof typeof CODE_CHECK];

interface CodeOwner {
  userId: number;
  purpose: AuthCodePurpose;
}

function hashCode({ userId, purpose }: CodeOwner, code: string): string {
  return keyedHash(HASH_PURPOSE.AUTH_CODE, `${purpose}:${userId}:${code}`);
}

export async function issueAuthCode(executor: DbExecutor, owner: CodeOwner): Promise<string> {
  const length = AUTH_CODE_LENGTH[owner.purpose];
  const code = randomInt(10 ** length).toString().padStart(length, "0");
  await upsertAuthCode(executor, { ...owner, codeHash: hashCode(owner, code), ttlMinutes: AUTH_CODE_TTL_MINUTES });
  return code;
}

/**
 * Ispravan kod se troši odmah. Ishod se vraća, a ne baca: greška bi poništila transakciju,
 * a s njom i upisani pogrešan pokušaj.
 */
export async function consumeAuthCode(tx: Transaction, owner: CodeOwner, code: string): Promise<CodeCheck> {
  const stored = await lockAuthCode(tx, owner.userId, owner.purpose);
  if (!stored) return CODE_CHECK.INVALID;
  if (stored.isExpired) {
    await deleteAuthCode(tx, stored.id);
    return CODE_CHECK.INVALID;
  }

  if (timingSafeEqual(Buffer.from(stored.codeHash), Buffer.from(hashCode(owner, code)))) {
    await deleteAuthCode(tx, stored.id);
    return CODE_CHECK.VALID;
  }

  const failedAttempts = stored.failedAttempts + 1;
  if (failedAttempts >= AUTH_CODE_MAX_FAILED_ATTEMPTS[owner.purpose]) {
    await deleteAuthCode(tx, stored.id);
    return CODE_CHECK.ATTEMPTS_EXCEEDED;
  }
  await setFailedAttempts(tx, stored.id, failedAttempts);
  return CODE_CHECK.INVALID;
}
