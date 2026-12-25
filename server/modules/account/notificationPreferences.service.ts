import type { NotificationPreferences } from "@shared/api/accountContract";
import { db } from "../../db/client";
import { notAuthenticated } from "../auth/authErrors";
import { findNotificationPreferences, saveNotificationPreferences } from "./account.repository";
import { lockActiveAccount } from "./activeAccount";

export async function getNotificationPreferences(userId: number): Promise<NotificationPreferences> {
  const preferences = await findNotificationPreferences(db, userId);
  if (!preferences) throw notAuthenticated();
  return preferences;
}

export async function updateNotificationPreferences(userId: number, preferences: NotificationPreferences): Promise<void> {
  await db.transaction(async (tx) => {
    await lockActiveAccount(tx, userId);
    await saveNotificationPreferences(tx, userId, preferences);
  });
}
