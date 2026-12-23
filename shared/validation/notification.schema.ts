import { z } from "zod";
import { ErrorKey } from "../constants/errorKeys.const";
import {
  NOTIFICATION_ACTION,
  NOTIFICATION_ACTION_VARIABLES,
  NOTIFICATION_BODY_MAX_LENGTH,
  NOTIFICATION_EMAIL_STATUS,
  NOTIFICATION_SUBJECT_MAX_LENGTH,
  NOTIFICATION_VARIABLE_PATTERN,
  SECRET_NOTIFICATION_VARIABLES,
  type NotificationAction,
  type NotificationVariable,
} from "../constants/notification.const";
import { dateParam, listQuerySchema, optionalParam } from "./list.schema";
import { requiredText } from "./text";

const KEY = ErrorKey.VALIDATION;

export const notificationTemplateListQuerySchema = listQuerySchema.extend({
  action: optionalParam(z.enum(NOTIFICATION_ACTION)),
  changedFrom: dateParam,
  changedTo: dateParam,
});
export type NotificationTemplateListQuery = z.infer<typeof notificationTemplateListQuerySchema>;

export const notificationEmailListQuerySchema = listQuerySchema.extend({
  action: optionalParam(z.enum(NOTIFICATION_ACTION)),
  status: optionalParam(z.enum(NOTIFICATION_EMAIL_STATUS)),
  createdFrom: dateParam,
  createdTo: dateParam,
});
export type NotificationEmailListQuery = z.infer<typeof notificationEmailListQuerySchema>;

const variableKeys = (text: string) => [...text.matchAll(NOTIFICATION_VARIABLE_PATTERN)].map(([, key]) => key ?? "");
/** Tekst koji osoba vidi u emailu, bez oznaka. */
const visibleText = (html: string) => html.replace(/<[^<>]*>/g, "").replace(/&nbsp;|\u00a0/g, " ");

/** Samo varijable akcije, i nijedna polomljena, npr. `{{resetCode}` ili `{{reset<b>Code</b>}}`. */
function hasOnlyKnownVariables(action: NotificationAction, text: string): boolean {
  const known: readonly string[] = NOTIFICATION_ACTION_VARIABLES[action];
  return variableKeys(text).every((key) => known.includes(key)) && !/\{\{|\}\}/.test(text.replace(NOTIFICATION_VARIABLE_PATTERN, ""));
}

/** Bez ovih podataka email nema svrhu, npr. kod za potvrdu. */
export function requiredVariables(action: NotificationAction): readonly NotificationVariable[] {
  return NOTIFICATION_ACTION_VARIABLES[action].filter((variable) => SECRET_NOTIFICATION_VARIABLES.some((secret) => secret === variable));
}

/** Naslov i tekst šablona; pravila za varijable zavise od akcije. */
export function templateTextSchema(action: NotificationAction) {
  return z.object({
    subject: requiredText(KEY.SUBJECT_REQUIRED, KEY.TEXT_TOO_LONG, NOTIFICATION_SUBJECT_MAX_LENGTH).refine(
      // Naslov se vidi i na zaključanom telefonu, pa kod u njega ne ide.
      (subject) =>
        hasOnlyKnownVariables(action, subject) &&
        !variableKeys(subject).some((key) => requiredVariables(action).some((variable) => variable === key)),
      { error: KEY.TEMPLATE_SUBJECT_VARIABLE },
    ),
    bodyHtml: z
      .string({ error: KEY.TEXT_REQUIRED })
      // Ove znakove Postgres odbija.
      .overwrite((html) => html.replace(/[\0\p{Cs}]/gu, ""))
      .max(NOTIFICATION_BODY_MAX_LENGTH, { error: KEY.TEXT_TOO_LONG, abort: true })
      .refine((html) => visibleText(html).trim() !== "", { error: KEY.TEXT_REQUIRED, abort: true })
      // Varijabla smije stajati samo u tekstu: u linku bi kod otišao na tuđu adresu.
      .refine(
        (html) =>
          hasOnlyKnownVariables(action, html) &&
          variableKeys(html).length === variableKeys(visibleText(html)).length,
        { error: KEY.TEMPLATE_VARIABLE_UNKNOWN, abort: true },
      )
      .refine(
        (html) => {
          const used = variableKeys(visibleText(html));
          return requiredVariables(action).every((variable) => used.includes(variable));
        },
        { error: KEY.TEMPLATE_CODE_REQUIRED },
      ),
  });
}
export type TemplateTextInput = z.infer<ReturnType<typeof templateTextSchema>>;

/** Verzija od koje je uređivanje krenulo. */
export const templateVersionSchema = z.object({ version: z.int32().min(1) });
