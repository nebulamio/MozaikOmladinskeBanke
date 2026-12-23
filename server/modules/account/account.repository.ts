import { and, eq } from "drizzle-orm";
import type { OwnProfile, PersonalData } from "@shared/api/accountContract";
import type { UpdateProfileInput } from "@shared/validation/account.schema";
import { isNotDeleted } from "@shared/schema/audit";
import { userProfiles, users } from "@shared/schema/index";
import type { DbExecutor, Transaction } from "../../db/client";
import { personalDataColumns } from "../auth/user.repository";

export async function findOwnProfile(executor: DbExecutor, userId: number): Promise<OwnProfile | undefined> {
  const [row] = await executor
    .select({
      email: users.email,
      firstName: users.firstName,
      lastName: users.lastName,
      personal: personalDataColumns,
    })
    .from(users)
    .leftJoin(userProfiles, eq(userProfiles.userId, users.id))
    .where(and(eq(users.id, userId), isNotDeleted(users.deletedAt)));
  return row;
}

export async function updateName(
  tx: Transaction,
  userId: number,
  name: Pick<UpdateProfileInput, "firstName" | "lastName">,
): Promise<void> {
  await tx
    .update(users)
    .set({ ...name, updatedBy: userId })
    .where(eq(users.id, userId));
}

/** Vraća `false` kad račun nema lične podatke. */
export async function updatePersonalData(tx: Transaction, userId: number, personal: PersonalData): Promise<boolean> {
  const updated = await tx
    .update(userProfiles)
    .set({ ...personal, updatedBy: userId })
    .where(eq(userProfiles.userId, userId))
    .returning({ userId: userProfiles.userId });
  return updated.length > 0;
}

export async function hasPersonalData(tx: Transaction, userId: number): Promise<boolean> {
  return (await tx.$count(userProfiles, eq(userProfiles.userId, userId))) > 0;
}
