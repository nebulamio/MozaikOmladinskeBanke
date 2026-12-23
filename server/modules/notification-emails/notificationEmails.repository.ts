import { and, desc, eq, or, sql } from "drizzle-orm";
import { notificationEmails, users } from "@shared/schema/index";
import type { NotificationEmailListQuery } from "@shared/validation/notification.schema";
import type { DbExecutor } from "../../db/client";
import { isWithinDays } from "../../db/dateRange";
import { containsText } from "../../db/search";
import { matchesPerson, personColumns } from "../access/people.repository";

const listColumns = {
  id: notificationEmails.id,
  action: notificationEmails.action,
  person: personColumns,
  email: notificationEmails.email,
  subject: notificationEmails.subject,
  status: notificationEmails.status,
  createdAt: notificationEmails.createdAt,
};

export async function findEmailsPage(executor: DbExecutor, query: NotificationEmailListQuery) {
  const { q, action, status, createdFrom, createdTo } = query;
  const where = and(
    action && eq(notificationEmails.action, action),
    status && eq(notificationEmails.status, status),
    q ? or(containsText(notificationEmails.email, q), matchesPerson(q)) : undefined,
    isWithinDays(notificationEmails.createdAt, createdFrom, createdTo),
  );
  const [rows, [count]] = await Promise.all([
    executor
      .select(listColumns)
      .from(notificationEmails)
      .innerJoin(users, eq(users.id, notificationEmails.userId))
      .where(where)
      .orderBy(desc(notificationEmails.createdAt), desc(notificationEmails.id))
      .limit(query.pageSize)
      .offset((query.page - 1) * query.pageSize),
    executor
      .select({ total: sql<number>`count(*)::integer` })
      .from(notificationEmails)
      .innerJoin(users, eq(users.id, notificationEmails.userId))
      .where(where),
  ]);
  return { rows, total: count?.total ?? 0 };
}

export async function findEmailDetails(executor: DbExecutor, id: number) {
  const [email] = await executor
    .select({
      ...listColumns,
      bodyHtml: notificationEmails.bodyHtml,
      sentAt: notificationEmails.sentAt,
      lastError: notificationEmails.lastError,
      providerMessageId: notificationEmails.providerMessageId,
    })
    .from(notificationEmails)
    .innerJoin(users, eq(users.id, notificationEmails.userId))
    .where(eq(notificationEmails.id, id));
  return email;
}
