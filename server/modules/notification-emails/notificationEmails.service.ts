import type { ListResponse } from "@shared/api/listContract";
import type { NotificationEmailDetails, NotificationEmailListItem } from "@shared/api/notificationContract";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import type { NotificationEmailListQuery } from "@shared/validation/notification.schema";
import { db } from "../../db/client";
import { AppError } from "../../errors/AppError";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { findEmailDetails, findEmailsPage } from "./notificationEmails.repository";

export async function listEmails(query: NotificationEmailListQuery): Promise<ListResponse<NotificationEmailListItem>> {
  const { rows, total } = await findEmailsPage(db, query);
  const items = rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
  return { items, total, page: query.page, pageSize: query.pageSize };
}

export async function getEmail(id: number): Promise<NotificationEmailDetails> {
  const email = await findEmailDetails(db, id);
  if (!email) throw new AppError("Email not found", HTTP_STATUS.NOT_FOUND, ErrorKey.NOTIFICATION_EMAIL.NOT_FOUND);
  return { ...email, createdAt: email.createdAt.toISOString(), sentAt: email.sentAt?.toISOString() ?? null };
}
