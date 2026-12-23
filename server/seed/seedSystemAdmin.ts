import { z } from "zod";
import { accountCredentialsSchema } from "@shared/validation/auth.schema";
import { parseEnv } from "../config/parse-env";
import { db } from "../db/client";
import { assignPackage, lockSystemAdminPackage } from "../modules/access/access.repository";
import { findAccountByEmail, insertUser } from "../modules/auth/user.repository";
import { hashPassword } from "../security/password";

const { email, password } = accountCredentialsSchema.shape;
const systemAdminEnvSchema = z.object({ SYSTEM_ADMIN_EMAIL: email, SYSTEM_ADMIN_PASSWORD: password });

const SYSTEM_ADMIN_NAME = { firstName: "System", lastName: "Admin" } as const;

/** Pravi račun samo ako ne postoji (lozinku postojećeg ne mijenja) i dodjeljuje mu paket „System admin“. */
export async function seedSystemAdmin(): Promise<boolean> {
  const credentials = parseEnv(systemAdminEnvSchema);
  const passwordHash = await hashPassword(credentials.SYSTEM_ADMIN_PASSWORD);
  return db.transaction(async (tx) => {
    const existing = await findAccountByEmail(tx, credentials.SYSTEM_ADMIN_EMAIL);
    // Nepotvrđen račun je mogao registrovati bilo ko, pa ne smije postati system admin.
    if (existing?.emailVerifiedAt === null) throw new Error("SYSTEM_ADMIN_EMAIL belongs to an unverified account");
    const now = new Date();
    const admin =
      existing ??
      (await insertUser(tx, {
        ...SYSTEM_ADMIN_NAME,
        email: credentials.SYSTEM_ADMIN_EMAIL,
        passwordHash,
        emailVerifiedAt: now,
        termsAcceptedAt: now,
        privacyAcceptedAt: now,
      }));
    await assignPackage(tx, admin.id, await lockSystemAdminPackage(tx));
    return existing === undefined;
  });
}
