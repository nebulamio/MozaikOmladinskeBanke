import type { Locale } from "@shared/constants/locale.const";
import { LOCALES } from "@shared/constants/locale.const";
import type { NotificationAction } from "@shared/constants/notification.const";
import type { TemplateTextInput } from "@shared/validation/notification.schema";
import { bs } from "./bs";
import { en } from "./en";

/** Svaki jezik mora imati tekst za svaku akciju. */
export type DefaultTemplates = Record<NotificationAction, TemplateTextInput>;

const DEFAULT_TEMPLATES: Record<Locale, DefaultTemplates> = {
  [LOCALES.BS]: bs,
  [LOCALES.EN]: en,
};

export function getDefaultTemplate(action: NotificationAction, locale: Locale): TemplateTextInput {
  return DEFAULT_TEMPLATES[locale][action];
}
