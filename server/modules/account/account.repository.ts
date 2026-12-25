import { and, eq } from "drizzle-orm";
import type { NotificationPreferences, OwnProfile } from "@shared/api/accountContract";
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

export async function findNotificationPreferences(
  executor: DbExecutor,
  userId: number,
): Promise<NotificationPreferences | undefined> {
  const [row] = await executor
    .select({ notifInApp: users.notifInApp, notifEmail: users.notifEmail })
    .from(users)
    .where(and(eq(users.id, userId), isNotDeleted(users.deletedAt)));
  return row;
}

export async function saveNotificationPreferences(
  tx: Transaction,
  userId: number,
  preferences: NotificationPreferences,
): Promise<void> {
  await tx.update(users).set({ ...preferences, updatedBy: userId }).where(eq(users.id, userId));
}
