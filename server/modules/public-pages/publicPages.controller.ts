import type { Request, Response } from "express";
import type { PageContentResponse, PageDraftResponse, PublicPageListItem } from "@shared/api/publicPageContract";
import { PAGE_CONTENT_SCHEMA, pageParamsSchema, pageVersionSchema } from "@shared/validation/pageContent.schema";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import type { AuthenticatedSession } from "../auth/session.service";
import { getPageContent, getPageDraft, listPages, savePageContent } from "./publicPages.service";

export async function handleList(_req: Request, res: Response): Promise<void> {
  const body: PublicPageListItem[] = await listPages();
  res.json(body);
}

export async function handleContent(req: Request, res: Response): Promise<void> {
  const body: PageContentResponse = await getPageContent(parseInput(pageParamsSchema, req.params).key);
  res.json(body);
}

export async function handleDraft(req: Request, res: Response): Promise<void> {
  const body: PageDraftResponse = await getPageDraft(parseInput(pageParamsSchema, req.params).key);
  res.json(body);
}

export async function handleSave(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const { key } = parseInput(pageParamsSchema, req.params);
  const input = parseInput(pageVersionSchema.extend({ content: PAGE_CONTENT_SCHEMA[key] }), req.body);
  await savePageContent(user.id, key, input);
  res.status(HTTP_STATUS.NO_CONTENT).end();
}
