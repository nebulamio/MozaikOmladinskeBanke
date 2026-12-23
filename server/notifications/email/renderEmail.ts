import type { Locale } from "@shared/constants/locale.const";
import {
  NOTIFICATION_SECRET_MASK,
  NOTIFICATION_SUBJECT_MAX_LENGTH,
  NOTIFICATION_VARIABLE_PATTERN,
  SECRET_NOTIFICATION_VARIABLES,
  type NotificationVariable,
} from "@shared/constants/notification.const";
import type { TemplateTextInput } from "@shared/validation/notification.schema";
import { wrapInLayout } from "./emailLayout";
import { escapeHtml } from "./escapeHtml";
import { senderName } from "./senderName";

export type TemplateValues = Partial<Record<NotificationVariable, string>>;

/** `{{ključ}}` s razmacima ispred: prazna vrijednost briše i njih („Zdravo ,“ → „Zdravo,“). */
const SPACED_VARIABLE = new RegExp(`(?<!\\s)(\\s*)${NOTIFICATION_VARIABLE_PATTERN.source}`, "g");

function fillVariables(template: string, values: TemplateValues, format: (value: string) => string): string {
  const valueByKey = new Map<string, string>(Object.entries(values));
  return template.replace(SPACED_VARIABLE, (_match, space: string, key: string) => {
    const value = valueByKey.get(key);
    return value ? `${space}${format(value)}` : "";
  });
}

export function maskSecrets(values: TemplateValues): TemplateValues {
  const masked = { ...values };
  for (const variable of SECRET_NOTIFICATION_VARIABLES) {
    if (masked[variable] !== undefined) masked[variable] = NOTIFICATION_SECRET_MASK;
  }
  return masked;
}

export function renderEmail({ subject, bodyHtml }: TemplateTextInput, values: TemplateValues, locale: Locale) {
  return {
    subject: fillVariables(subject, values, (value) => value)
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, NOTIFICATION_SUBJECT_MAX_LENGTH),
    html: wrapInLayout(fillVariables(bodyHtml, values, escapeHtml), senderName, locale),
  };
}
