import { and, eq, sql } from "drizzle-orm";
import { DELETED_USER } from "@shared/constants/user.const";
import { userProfiles, users } from "@shared/schema/index";
import { isNotDeleted } from "@shared/schema/audit";
import type { DbExecutor, Transaction } from "../../db/client";

const accountColumns = {
  id: users.id,
  email: users.email,
  firstName: users.firstName,
  lastName: users.lastName,
  passwordHash: users.passwordHash,
  status: users.status,
  emailVerifiedAt: users.emailVerifiedAt,
};

/** Lični podaci kako ih vide osoba i system admin; pripadnost grupama nije među njima. */
export const personalDataColumns = {
  phone: userProfiles.phone,
  city: userProfiles.city,
  birthDate: userProfiles.birthDate,
  gender: userProfiles.gender,
};

/** Podaci računa za prijavu i kodove; `passwordHash` ne smije napustiti server. */
export type Account = Pick<typeof users.$inferSelect, keyof typeof accountColumns>;
type NewUser = typeof users.$inferInsert;
type NewProfile = Omit<typeof userProfiles.$inferInsert, "userId">;

export async function findAccountByEmail(executor: DbExecutor, email: string): Promise<Account | undefined> {
  const [account] = await executor
    .select(accountColumns)
    .from(users)
    .where(and(eq(users.email, email), isNotDeleted(users.deletedAt)));
  return account;
}

/** Zaključava račun do kraja transakcije: prijava, nova lozinka i suspenzija idu jedna po jedna. */
// Ne `update`: strani ključevi drugih izmjena (npr. `updated_by`) bi tada čekali ovaj red, pa bi se dvije izmjene blokirale.
export async function lockAccount(tx: Transaction, userId: number): Promise<Account | undefined> {
  const [account] = await tx
    .select(accountColumns)
    .from(users)
    .where(and(eq(users.id, userId), isNotDeleted(users.deletedAt)))
    .for("no key update");
  return account;
}

export async function insertUser(executor: DbExecutor, user: NewUser): Promise<Account> {
  const [account] = await executor.insert(users).values(user).returning(accountColumns);
  if (!account) throw new Error("User insert returned no row");
  return account;
}

export async function insertProfile(executor: DbExecutor, userId: number, profile: NewProfile): Promise<void> {
  await executor.insert(userProfiles).values({ ...profile, userId });
}

/** Podaci za Brevo; račun bez profila (system admin) nije kontakt. */
export async function findContact(executor: DbExecutor, userId: number) {
  const [contact] = await executor
    .select({
      email: users.email,
      firstName: users.firstName,
      lastName: users.lastName,
      ...personalDataColumns,
    })
    .from(users)
    .innerJoin(userProfiles, eq(userProfiles.userId, users.id))
    .where(eq(users.id, userId));
  return contact;
}

/** Osoba je kodom dokazala da je email njen, pa je ona i autor izmjene. */
export async function markEmailVerified(executor: DbExecutor, userId: number): Promise<void> {
  await executor
    .update(users)
    .set({ emailVerifiedAt: sql`coalesce(${users.emailVerifiedAt}, now())`, updatedBy: userId })
    .where(eq(users.id, userId));
}

/** System admin može biti samo jedan; istovremen drugi upis odbija jedinstveni indeks. */
export async function hasSystemAdmin(executor: DbExecutor): Promise<boolean> {
  return (await executor.$count(users, eq(users.isSystemAdmin, true))) > 0;
}

export async function isSystemAdmin(executor: DbExecutor, userId: number): Promise<boolean> {
  return (await executor.$count(users, and(eq(users.id, userId), eq(users.isSystemAdmin, true)))) > 0;
}

export async function markSystemAdmin(tx: Transaction, userId: number): Promise<void> {
  await tx.update(users).set({ isSystemAdmin: true }).where(eq(users.id, userId));
}

export async function updatePassword(executor: DbExecutor, userId: number, passwordHash: string): Promise<void> {
  await executor.update(users).set({ passwordHash, updatedBy: userId }).where(eq(users.id, userId));
}

export async function touchLastLogin(executor: DbExecutor, userId: number): Promise<void> {
  await executor
    .update(users)
    // Prijava nije izmjena podataka, pa `updated_at` ostaje isti.
    .set({ lastLoginAt: sql`now()`, updatedAt: sql`${users.updatedAt}` })
    .where(eq(users.id, userId));
}

/**
 * Brisanje računa: red ostaje radi historije, a ime, email i lozinka se zamjenjuju.
 * Lični podaci iz registracije se brišu sasvim.
 */
export async function anonymiseAccount(tx: Transaction, userId: number, deletedBy: number): Promise<void> {
  await tx.delete(userProfiles).where(eq(userProfiles.userId, userId));
  await tx
    .update(users)
    .set({
      email: DELETED_USER.email(userId),
      firstName: DELETED_USER.FIRST_NAME,
      lastName: DELETED_USER.LAST_NAME,
      passwordHash: DELETED_USER.PASSWORD_HASH,
      lastLoginAt: null,
      deletedAt: sql`now()`,
      deletedBy,
      updatedBy: deletedBy,
    })
    .where(eq(users.id, userId));
}
