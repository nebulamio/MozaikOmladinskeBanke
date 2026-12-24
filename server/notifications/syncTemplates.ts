import { DEFAULT_LOCALE } from "@shared/constants/locale.const";
import { NOTIFICATION_ACTION } from "@shared/constants/notification.const";
import { db, type Transaction } from "../db/client";
import { ensureTemplate, refreshTemplateText } from "./notifications.repository";
import { getDefaultTemplate } from "./templates/defaultTemplate";

type TemplateWrite = typeof ensureTemplate;

/** U bazi je samo zadani jezik; ostali se čitaju iz koda dok ne dođe prebacivanje jezika. */
async function forEachTemplate(tx: Transaction, write: TemplateWrite): Promise<void> {
  for (const action of Object.values(NOTIFICATION_ACTION)) {
    await write(tx, action, DEFAULT_LOCALE, getDefaultTemplate(action, DEFAULT_LOCALE));
  }
}

/** Pri startu: samo dodaje šablone koji nedostaju, pa stariji kod ne može vratiti stare tekstove. */
export async function ensureNotificationTemplates(): Promise<void> {
  await db.transaction((tx) => forEachTemplate(tx, ensureTemplate));
}

/** Uz migraciju: i početni tekstovi koje niko nije mijenjao postaju isti kao u kodu. */
export async function syncNotificationTemplates(): Promise<void> {
  await db.transaction(async (tx) => {
    await forEachTemplate(tx, ensureTemplate);
    await forEachTemplate(tx, refreshTemplateText);
  });
}
