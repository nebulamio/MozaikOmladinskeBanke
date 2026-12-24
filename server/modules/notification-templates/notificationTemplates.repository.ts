import { and, asc, eq, isNotNull, sql } from "drizzle-orm";
import type { Locale } from "@shared/constants/locale.const";
import { notificationTemplates, notificationTemplateTexts, users } from "@shared/schema/index";
import type { NotificationTemplateListQuery, TemplateTextInput } from "@shared/validation/notification.schema";
import type { DbExecutor } from "../../db/client";
import { isWithinDays } from "../../db/dateRange";
import { containsText } from "../../db/search";

const hasTemplate = eq(notificationTemplateTexts.templateId, notificationTemplates.id);
const isTextOf = (templateId: number, locale: Locale) =>
  and(eq(notificationTemplateTexts.templateId, templateId), eq(notificationTemplateTexts.locale, locale));

export async function findTemplatesPage(executor: DbExecutor, locale: Locale, query: NotificationTemplateListQuery) {
  const { q, action, changedFrom, changedTo } = query;
  const where = and(
    eq(notificationTemplateTexts.locale, locale),
    action && eq(notificationTemplates.action, action),
    q ? containsText(notificationTemplateTexts.subject, q) : undefined,
    // Početni tekst nema datum izmjene, pa ga filter po datumu izostavlja.
    changedFrom || changedTo ? isNotNull(notificationTemplateTexts.updatedBy) : undefined,
    isWithinDays(notificationTemplateTexts.updatedAt, changedFrom, changedTo),
  );
  const [rows, [count]] = await Promise.all([
    executor
      .select({
        id: notificationTemplates.id,
        action: notificationTemplates.action,
        subject: notificationTemplateTexts.subject,
        updatedAt: notificationTemplateTexts.updatedAt,
        editor: { firstName: users.firstName, lastName: users.lastName },
      })
      .from(notificationTemplates)
      .innerJoin(notificationTemplateTexts, hasTemplate)
      .leftJoin(users, eq(users.id, notificationTemplateTexts.updatedBy))
      .where(where)
      .orderBy(asc(notificationTemplates.id))
      .limit(query.pageSize)
      .offset((query.page - 1) * query.pageSize),
    executor
      .select({ total: sql<number>`count(*)::integer` })
      .from(notificationTemplates)
      .innerJoin(notificationTemplateTexts, hasTemplate)
      .where(where),
  ]);
  return { rows, total: count?.total ?? 0 };
}

export async function findTemplateById(executor: DbExecutor, id: number, locale: Locale) {
  const [template] = await executor
    .select({
      id: notificationTemplates.id,
      action: notificationTemplates.action,
      subject: notificationTemplateTexts.subject,
      bodyHtml: notificationTemplateTexts.bodyHtml,
      version: notificationTemplateTexts.version,
    })
    .from(notificationTemplates)
    .innerJoin(notificationTemplateTexts, hasTemplate)
    .where(isTextOf(id, locale));
  return template;
}

/** Vraća `false` ako `version` više nije zadnja. */
export async function updateTemplateText(
  executor: DbExecutor,
  target: { id: number; locale: Locale; version: number },
  text: TemplateTextInput,
  actorId: number,
): Promise<boolean> {
  const rows = await executor
    .update(notificationTemplateTexts)
    .set({ ...text, version: sql`${notificationTemplateTexts.version} + 1`, updatedBy: actorId })
    .where(and(isTextOf(target.id, target.locale), eq(notificationTemplateTexts.version, target.version)))
    .returning({ version: notificationTemplateTexts.version });
  return rows.length > 0;
}
