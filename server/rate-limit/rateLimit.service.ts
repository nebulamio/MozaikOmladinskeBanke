import { ErrorKey, type ErrorKeyValue } from "@shared/constants/errorKeys.const";
import type { RateLimitRule } from "@shared/constants/rateLimit.const";
import { AppError } from "../errors/AppError";
import { HTTP_STATUS } from "../errors/httpStatus.const";
import { HASH_PURPOSE, keyedHash } from "../security/keyedHash";
import { decrementHits, incrementHits } from "./rateLimit.repository";

export interface RateLimit {
  rule: RateLimitRule;
  /** Na koga se broji: IP, email ili osoba. */
  subject: string;
}

/** U bazi stoji heš subjekta, ne IP ili email. */
function toKey({ rule, subject }: RateLimit): string {
  return `${rule.keyPrefix}:${keyedHash(HASH_PURPOSE.RATE_LIMIT, subject)}`;
}

async function refund(limits: readonly RateLimit[]): Promise<void> {
  await Promise.all(limits.map((limit) => decrementHits(toKey(limit))));
}

/**
 * Broji pokušaj na svakoj granici redom i staje na prvoj prekoračenoj, a ranijima vraća pokušaj.
 * Zato zaustavljen IP ne troši granicu tuđeg emaila, a jedna zaustavljena osoba ne troši granicu
 * IP-a koji dijeli s drugima (npr. škola).
 */
export async function tryConsume(limits: readonly RateLimit[]): Promise<boolean> {
  for (const [index, limit] of limits.entries()) {
    const hits = await incrementHits(toKey(limit), limit.rule.windowMinutes);
    if (hits > limit.rule.max) {
      await refund(limits.slice(0, index));
      return false;
    }
  }
  return true;
}

export async function consumeOrThrow(limits: readonly RateLimit[]): Promise<void> {
  if (await tryConsume(limits)) return;
  throw new AppError("Too many requests", HTTP_STATUS.TOO_MANY_REQUESTS, ErrorKey.COMMON.TOO_MANY_REQUESTS);
}

/**
 * Broji samo neuspjele pokušaje. Pokušaj se upiše prije provjere, pa ni istovremeni zahtjevi
 * ne mogu preći granicu. Vraća se poslije uspjeha i poznate greške koja nije u `failureKeys`;
 * poslije neočekivane greške ostaje upisan, da kvar ne ukloni ograničenje.
 */
export async function limitFailures<T>(
  limits: readonly RateLimit[],
  failureKeys: readonly ErrorKeyValue[],
  attempt: () => Promise<T>,
): Promise<T> {
  await consumeOrThrow(limits);
  try {
    const result = await attempt();
    await refund(limits);
    return result;
  } catch (error) {
    const isOtherOutcome = error instanceof AppError && !failureKeys.includes(error.errorKey);
    if (isOtherOutcome) await refund(limits);
    throw error;
  }
}
