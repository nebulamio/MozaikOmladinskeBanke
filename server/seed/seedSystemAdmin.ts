import { z } from "zod";
import { accountCredentialsSchema } from "@shared/validation/auth.schema";
import { parseEnv } from "../config/parse-env";
import { db } from "../db/client";
import { findAccountByEmail, insertUser } from "../modules/auth/user.repository";
import { hashPassword } from "../security/password";

const { email, password } = accountCredentialsSchema.shape;
const systemAdminEnvSchema = z.object({ SYSTEM_ADMIN_EMAIL: email, SYSTEM_ADMIN_PASSWORD: password });

const SYSTEM_ADMIN_NAME = { firstName: "System", lastName: "Admin" } as const;

/** Pravi račun samo ako ne postoji; lozinku postojećeg računa ne mijenja. Paket dolazi s jezgrom prava. */
export async function seedSystemAdmin(): Promise<boolean> {
  const credentials = parseEnv(systemAdminEnvSchema);
  const existing = await findAccountByEmail(db, credentials.SYSTEM_ADMIN_EMAIL);
  // Nepotvrđen račun je mogao registrovati bilo ko, pa ne smije postati system admin.
  if (existing?.emailVerifiedAt === null) throw new Error("SYSTEM_ADMIN_EMAIL belongs to an unverified account");
  if (existing) return false;

  const now = new Date();
  await insertUser(db, {
    ...SYSTEM_ADMIN_NAME,
    email: credentials.SYSTEM_ADMIN_EMAIL,
    passwordHash: await hashPassword(credentials.SYSTEM_ADMIN_PASSWORD),
    emailVerifiedAt: now,
    termsAcceptedAt: now,
    privacyAcceptedAt: now,
  });
  return true;
}
