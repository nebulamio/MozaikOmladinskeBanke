import { z } from "zod";
import { ACCESS_AUDIT_TYPE } from "@shared/constants/accessAudit.const";
import { accountCredentialsSchema } from "@shared/validation/auth.schema";
import { parseEnv } from "../config/parse-env";
import { db } from "../db/client";
import { assignPackage, countActiveHolders, lockSystemAdminPackage } from "../modules/access/access.repository";
import { findPackagesOfUsers } from "../modules/access/people.repository";
import { insertAccessAudit } from "../modules/access/accessAudit.repository";
import { findAccountByEmail, insertUser } from "../modules/auth/user.repository";
import { findDirectActions } from "../modules/user-access/userAccess.repository";
import { hashPassword } from "../security/password";

const { email, password } = accountCredentialsSchema.shape;
const systemAdminEnvSchema = z.object({ SYSTEM_ADMIN_EMAIL: email, SYSTEM_ADMIN_PASSWORD: password });

const SYSTEM_ADMIN_NAME = { firstName: "System", lastName: "Admin" } as const;

/** Pravi račun samo ako ne postoji (lozinku postojećeg ne mijenja) i dodjeljuje mu paket „System admin“ ako ga niko nema. */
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
    const packageId = await lockSystemAdminPackage(tx);
    // Samo kad nema nijednog system admina: seed ne smije vratiti paket koji je nekome oduzet.
    if ((await countActiveHolders(tx, packageId)) === 0) {
      const heldPackages = (await findPackagesOfUsers(tx, [admin.id])).get(admin.id) ?? [];
      const before = { packageIds: heldPackages.map(({ id }) => id), actions: await findDirectActions(tx, admin.id) };
      if (await assignPackage(tx, admin.id, packageId)) {
        await insertAccessAudit(tx, {
          type: ACCESS_AUDIT_TYPE.USER_ACCESS_CHANGED,
          actorId: null,
          userId: admin.id,
          details: { before, after: { ...before, packageIds: [...before.packageIds, packageId] } },
        });
      }
    }
    return existing === undefined;
  });
}
