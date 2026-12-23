import type { Request, Response } from "express";
import type { PageScreenKey } from "@shared/access/publicPageAccess";
import type { PageContentResponse, PageDraftResponse, PublicPageListItem } from "@shared/api/publicPageContract";
import type { PublicPageKey } from "@shared/constants/publicPage.const";
import { PAGE_CONTENT_SCHEMA, pageVersionSchema } from "@shared/validation/pageContent.schema";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import type { AuthenticatedSession } from "../auth/session.service";
import { getPageContent, getPageDraft, listPages, savePageContent } from "./publicPages.service";

export const listHandler = (screen: PageScreenKey) => async (_req: Request, res: Response) => {
  const body: PublicPageListItem[] = await listPages(screen);
  res.json(body);
};

export const contentHandler = (key: PublicPageKey) => async (_req: Request, res: Response) => {
  const body: PageContentResponse = await getPageContent(key);
  res.json(body);
};

export const draftHandler = (key: PublicPageKey) => async (_req: Request, res: Response) => {
  const body: PageDraftResponse = await getPageDraft(key);
  res.json(body);
};

export function saveHandler(key: PublicPageKey) {
  const bodySchema = pageVersionSchema.extend({ content: PAGE_CONTENT_SCHEMA[key] });
  return async (req: Request, res: Response, { user }: AuthenticatedSession) => {
    await savePageContent(user.id, key, parseInput(bodySchema, req.body));
    res.status(HTTP_STATUS.NO_CONTENT).end();
  };
}
