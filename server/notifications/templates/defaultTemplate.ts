import type { Locale } from "@shared/constants/locale.const";
import { LOCALES } from "@shared/constants/locale.const";
import type { NotificationAction } from "@shared/constants/notification.const";
import { senderName } from "../email/senderName";
import { bs } from "./bs";
import { en } from "./en";

export interface TemplateText {
  subject: string;
  bodyHtml: string;
}

/** Svaki jezik mora imati tekst za svaku akciju. */
export type DefaultTemplates = Record<NotificationAction, (appName: string) => TemplateText>;

const DEFAULT_TEMPLATES: Record<Locale, DefaultTemplates> = {
  [LOCALES.BS]: bs,
  [LOCALES.EN]: en,
};

export function getDefaultTemplate(action: NotificationAction, locale: Locale): TemplateText {
  return DEFAULT_TEMPLATES[locale][action](senderName);
}
