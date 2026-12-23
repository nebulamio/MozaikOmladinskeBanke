import { LOCALES, type Locale } from "@shared/constants/locale.const";
import type { NotificationAction } from "../notificationAction.const";
import { bs } from "./bs";
import type { CodeEmailCopy, CodeEmailData } from "./codeEmail";
import { en } from "./en";

/** Svaki jezik mora imati tekst za svaku akciju. */
export type NotificationTemplates = Record<NotificationAction, (data: CodeEmailData) => CodeEmailCopy>;

export const notificationTemplates: Record<Locale, NotificationTemplates> = {
  [LOCALES.BS]: bs,
  [LOCALES.EN]: en,
};
