import { z } from "zod";
import { ACCESS_AUDIT_TYPE } from "@shared/constants/accessAudit.const";
import { USER_STATUS } from "@shared/constants/user.const";
import { accountCredentialsSchema } from "@shared/validation/auth.schema";
import { parseEnv } from "../config/parse-env";
import { db } from "../db/client";
import { removeAllGrants } from "../modules/access/access.repository";
import { insertAccessAudit } from "../modules/access/accessAudit.repository";
import { findAccountByEmail, hasSystemAdmin, insertUser, markSystemAdmin } from "../modules/auth/user.repository";
import { hashPassword } from "../security/password";

const { email, password } = accountCredentialsSchema.shape;
const systemAdminEnvSchema = z.object({ SYSTEM_ADMIN_EMAIL: email, SYSTEM_ADMIN_PASSWORD: password });

const SYSTEM_ADMIN_NAME = { firstName: "System", lastName: "Admin" } as const;

/** Ako system admina nema, pravi račun (postojećem ne mijenja lozinku) i upisuje mu oznaku system admina. */
export async function seedSystemAdmin(): Promise<boolean> {
  const credentials = parseEnv(systemAdminEnvSchema);
  const passwordHash = await hashPassword(credentials.SYSTEM_ADMIN_PASSWORD);
  return db.transaction(async (tx) => {
    // System admin je samo jedan: drugi email u `.env` ne pravi ni račun ni još jednog admina.
    if (await hasSystemAdmin(tx)) return false;

    const existing = await findAccountByEmail(tx, credentials.SYSTEM_ADMIN_EMAIL);
    // Nepotvrđen račun je mogao registrovati bilo ko, pa ne smije postati system admin.
    if (existing?.emailVerifiedAt === null) throw new Error("SYSTEM_ADMIN_EMAIL belongs to an unverified account");
    if (existing && existing.status !== USER_STATUS.ACTIVE) throw new Error("SYSTEM_ADMIN_EMAIL belongs to a suspended account");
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
    // Admin je izvan dodjele, pa ono što je račun ranije imao ne smije ostati.
    const before = await removeAllGrants(tx, admin.id);
    await markSystemAdmin(tx, admin.id);
    await insertAccessAudit(tx, {
      type: ACCESS_AUDIT_TYPE.USER_ACCESS_CHANGED,
      actorId: null,
      userId: admin.id,
      details: { before: { ...before, isSystemAdmin: false }, after: { packageIds: [], actions: [], isSystemAdmin: true } },
    });
    return true;
  });
}
