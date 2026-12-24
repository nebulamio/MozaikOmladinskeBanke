import type { Request, Response } from "express";
import type { ListResponse } from "@shared/api/listContract";
import type { EmailPreview, NotificationTemplateDetails, NotificationTemplateListItem } from "@shared/api/notificationContract";
import { idParamsSchema } from "@shared/validation/list.schema";
import {
  notificationTemplateListQuerySchema,
  templateVersionSchema,
} from "@shared/validation/notification.schema";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import type { AuthenticatedSession } from "../auth/session.service";
import { getTemplate, listTemplates, previewTemplate, saveTemplate } from "./notificationTemplates.service";

const templateId = (req: Request) => parseInput(idParamsSchema, req.params).id;

export async function handleList(req: Request, res: Response): Promise<void> {
  const body: ListResponse<NotificationTemplateListItem> = await listTemplates(
    parseInput(notificationTemplateListQuerySchema, req.query),
  );
  res.json(body);
}

export async function handleDetails(req: Request, res: Response): Promise<void> {
  const body: NotificationTemplateDetails = await getTemplate(templateId(req));
  res.json(body);
}

export async function handlePreview(req: Request, res: Response): Promise<void> {
  const body: EmailPreview = await previewTemplate(templateId(req), req.body);
  res.json(body);
}

export async function handleSave(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const { version } = parseInput(templateVersionSchema, req.body);
  await saveTemplate(user.id, templateId(req), version, req.body);
  res.status(HTTP_STATUS.NO_CONTENT).end();
}
