import type { Request, Response } from "express";
import type { ListResponse } from "@shared/api/listContract";
import type { NotificationEmailDetails, NotificationEmailListItem } from "@shared/api/notificationContract";
import { idParamsSchema } from "@shared/validation/list.schema";
import { notificationEmailListQuerySchema } from "@shared/validation/notification.schema";
import { parseInput } from "../../http/parseInput";
import { getEmail, listEmails } from "./notificationEmails.service";

export async function handleList(req: Request, res: Response): Promise<void> {
  const body: ListResponse<NotificationEmailListItem> = await listEmails(
    parseInput(notificationEmailListQuerySchema, req.query),
  );
  res.json(body);
}

export async function handleDetails(req: Request, res: Response): Promise<void> {
  const body: NotificationEmailDetails = await getEmail(parseInput(idParamsSchema, req.params).id);
  res.json(body);
}
