import { DEFAULT_LOCALE } from "@shared/constants/locale.const";
import { NOTIFICATION_ACTION } from "@shared/constants/notification.const";
import { db } from "../db/client";
import { ensureTemplate } from "./notifications.repository";
import { getDefaultTemplate } from "./templates/defaultTemplate";

/** U bazi je samo zadani jezik; ostali se čitaju iz koda dok ne dođe prebacivanje jezika. */
export async function syncNotificationTemplates(): Promise<void> {
  await db.transaction(async (tx) => {
    for (const action of Object.values(NOTIFICATION_ACTION)) {
      await ensureTemplate(tx, action, DEFAULT_LOCALE, getDefaultTemplate(action, DEFAULT_LOCALE));
    }
  });
}
