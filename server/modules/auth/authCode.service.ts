import { randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import {
  AUTH_CODE_LENGTH,
  AUTH_CODE_MAX_FAILED_ATTEMPTS,
  AUTH_CODE_PURPOSE,
  AUTH_CODE_TTL_MINUTES,
  PASSWORD_RESET_LINK_TOKEN_BYTES,
  PASSWORD_RESET_LINK_TOKEN_PATTERN,
  PASSWORD_RESET_LINK_TTL_HOURS,
  type AuthCodePurpose,
  type TypedCodePurpose,
} from "@shared/constants/authCode.const";
import { MINUTES_PER_HOUR } from "@shared/constants/time.const";
import { bodyIdSchema } from "@shared/validation/list.schema";
import type { DbExecutor, Transaction } from "../../db/client";
import { HASH_PURPOSE, keyedHash } from "../../security/keyedHash";
import { deleteAuthCode, findAuthCode, lockAuthCode, setFailedAttempts, upsertAuthCode } from "./authCode.repository";

export const CODE_CHECK = {
  VALID: "valid",
  INVALID: "invalid",
  ATTEMPTS_EXCEEDED: "attempts_exceeded",
} as const;
type CodeCheck = (typeof CODE_CHECK)[keyof typeof CODE_CHECK];

interface CodeOwner<Purpose extends AuthCodePurpose = TypedCodePurpose> {
  userId: number;
  purpose: Purpose;
}

function hashCode({ userId, purpose }: CodeOwner<AuthCodePurpose>, code: string): string {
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

  if (isSameHash(stored.codeHash, hashCode(owner, code))) {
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

const isSameHash = (stored: string, given: string) => timingSafeEqual(Buffer.from(stored), Buffer.from(given));

/** Novi token zamjenjuje raniji link iste osobe. Vraća token kako stoji u linku. */
export async function issueResetLinkToken(executor: DbExecutor, userId: number): Promise<string> {
  const owner = { userId, purpose: AUTH_CODE_PURPOSE.PASSWORD_RESET_LINK };
  const secret = randomBytes(PASSWORD_RESET_LINK_TOKEN_BYTES).toString("base64url");
  await upsertAuthCode(executor, {
    ...owner,
    codeHash: hashCode(owner, secret),
    ttlMinutes: PASSWORD_RESET_LINK_TTL_HOURS * MINUTES_PER_HOUR,
  });
  return `${userId}.${secret}`;
}

interface ResetLinkToken {
  userId: number;
  secret: string;
}

/** Dijelovi tokena iz linka; ne govori da li token važi. ID izvan opsega baze nije token. */
export function parseResetLinkToken(token: string): ResetLinkToken | undefined {
  const [, id, secret] = PASSWORD_RESET_LINK_TOKEN_PATTERN.exec(token) ?? [];
  const { data: userId } = bodyIdSchema.safeParse(Number(id));
  return userId === undefined || secret === undefined ? undefined : { userId, secret };
}

/** Samo provjera: link i poslije nje važi. */
export async function isResetLinkTokenValid(executor: DbExecutor, { userId, secret }: ResetLinkToken): Promise<boolean> {
  const owner = { userId, purpose: AUTH_CODE_PURPOSE.PASSWORD_RESET_LINK };
  const stored = await findAuthCode(executor, userId, owner.purpose);
  return stored !== undefined && !stored.isExpired && isSameHash(stored.codeHash, hashCode(owner, secret));
}

/**
 * Ispravan token se troši odmah. Pogrešan se ne broji: ne može se pogoditi,
 * a brojanje bi svakome ko zna ID osobe dalo da joj poništi link.
 */
export async function consumeResetLinkToken(tx: Transaction, { userId, secret }: ResetLinkToken): Promise<boolean> {
  const owner = { userId, purpose: AUTH_CODE_PURPOSE.PASSWORD_RESET_LINK };
  const stored = await lockAuthCode(tx, userId, owner.purpose);
  if (!stored) return false;
  if (stored.isExpired) {
    await deleteAuthCode(tx, stored.id);
    return false;
  }
  if (!isSameHash(stored.codeHash, hashCode(owner, secret))) return false;
  await deleteAuthCode(tx, stored.id);
  return true;
}
