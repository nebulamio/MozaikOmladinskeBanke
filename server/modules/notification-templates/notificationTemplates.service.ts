import type { ListResponse } from "@shared/api/listContract";
import type {
  EmailPreview,
  NotificationTemplateDetails,
  NotificationTemplateListItem,
} from "@shared/api/notificationContract";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { DEFAULT_LOCALE } from "@shared/constants/locale.const";
import {
  templateTextSchema,
  type NotificationTemplateListQuery,
  type TemplateTextInput,
} from "@shared/validation/notification.schema";
import { db } from "../../db/client";
import { AppError } from "../../errors/AppError";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import { EXAMPLE_VALUES } from "../../notifications/email/exampleValues.const";
import { fillPlatformName, renderEmail } from "../../notifications/email/renderEmail";
import { getDefaultTemplate } from "../../notifications/templates/defaultTemplate";
import { findTemplateById, findTemplatesPage, updateTemplateText } from "./notificationTemplates.repository";
import { sanitizeTemplateHtml } from "./sanitizeTemplateHtml";

export async function listTemplates(
  query: NotificationTemplateListQuery,
): Promise<ListResponse<NotificationTemplateListItem>> {
  const { rows, total } = await findTemplatesPage(db, DEFAULT_LOCALE, query);
  const items = rows.map(({ updatedAt, editor, ...row }) => ({
    ...row,
    subject: fillPlatformName(row.subject),
    lastChange: editor && { at: updatedAt.toISOString(), ...editor },
  }));
  return { items, total, page: query.page, pageSize: query.pageSize };
}

async function requireTemplate(id: number) {
  const template = await findTemplateById(db, id, DEFAULT_LOCALE);
  if (!template) {
    throw new AppError("Template not found", HTTP_STATUS.NOT_FOUND, ErrorKey.NOTIFICATION_TEMPLATE.NOT_FOUND);
  }
  return template;
}

export async function getTemplate(id: number): Promise<NotificationTemplateDetails> {
  const template = await requireTemplate(id);
  return { ...template, initial: getDefaultTemplate(template.action, DEFAULT_LOCALE) };
}

/**
 * Provjera je ovdje, a ne u kontroleru, jer pravila zavise od akcije šablona.
 * Poslije čišćenja se ponavlja: kod u obrisanoj oznaci se ne smije računati kao da je u tekstu.
 */
async function readText(id: number, input: unknown): Promise<TemplateTextInput> {
  const { action } = await requireTemplate(id);
  const schema = templateTextSchema(action);
  const text = parseInput(schema, input);
  return parseInput(schema, { ...text, bodyHtml: sanitizeTemplateHtml(text.bodyHtml) });
}

export async function previewTemplate(id: number, input: unknown): Promise<EmailPreview> {
  return renderEmail(await readText(id, input), EXAMPLE_VALUES[DEFAULT_LOCALE], DEFAULT_LOCALE);
}

export async function saveTemplate(actorId: number, id: number, version: number, input: unknown): Promise<void> {
  const text = await readText(id, input);
  if (await updateTemplateText(db, { id, locale: DEFAULT_LOCALE, version }, text, actorId)) return;
  throw new AppError(
    "Template was changed by someone else",
    HTTP_STATUS.CONFLICT,
    ErrorKey.NOTIFICATION_TEMPLATE.VERSION_CONFLICT,
  );
}
