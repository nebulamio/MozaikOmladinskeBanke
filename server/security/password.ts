import { randomBytes } from "node:crypto";
import bcrypt from "bcrypt";
import { PASSWORD_HASH_COST } from "@shared/constants/password.const";

const DUMMY_PASSWORD_BYTES = 32;
/** Provjera za nepostojeći račun traje kao i za postojeći, pa vrijeme odgovora ne otkriva račun. */
const dummyHash = bcrypt.hash(randomBytes(DUMMY_PASSWORD_BYTES).toString("base64url"), PASSWORD_HASH_COST);

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, PASSWORD_HASH_COST);
}

export async function verifyPassword(password: string, passwordHash: string | undefined): Promise<boolean> {
  const matches = await bcrypt.compare(password, passwordHash ?? (await dummyHash));
  return matches && passwordHash !== undefined;
}
