import { createHmac } from "node:crypto";
import { env } from "../config/env";

/** Svaka namjena ima svoju oznaku, pa se heš iz jedne tabele ne može koristiti u drugoj. */
export const HASH_PURPOSE = {
  AUTH_CODE: "auth_code",
  RATE_LIMIT: "rate_limit",
} as const;
type HashPurpose = (typeof HASH_PURPOSE)[keyof typeof HASH_PURPOSE];

/** Za vrijednosti koje se bez tajne lako pogode (kod, IP, email). */
export function keyedHash(purpose: HashPurpose, value: string): string {
  return createHmac("sha256", env.HMAC_SECRET).update(`${purpose}:${value}`).digest("base64url");
}
