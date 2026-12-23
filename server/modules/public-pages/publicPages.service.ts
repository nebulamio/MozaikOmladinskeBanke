import type { PageContentResponse, PageContentUpdate } from "@shared/api/publicPageContract";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { UNSAVED_PAGE_VERSION, type PublicPageKey } from "@shared/constants/publicPage.const";
import { PAGE_CONTENT_SCHEMA } from "@shared/validation/pageContent.schema";
import { db } from "../../db/client";
import { AppError } from "../../errors/AppError";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { findPageContent, insertPageContent, updatePageContent } from "./publicPages.repository";

export async function getPageContent(pageKey: PublicPageKey): Promise<PageContentResponse> {
  const saved = await findPageContent(db, pageKey);
  if (!saved) return { content: null, version: UNSAVED_PAGE_VERSION };
  // Sadržaj je mogao biti sačuvan prije zadnje izmjene sheme.
  return { content: PAGE_CONTENT_SCHEMA[pageKey].parse(saved.content), version: saved.version };
}

export async function savePageContent(
  actorId: number,
  pageKey: PublicPageKey,
  { content, version }: PageContentUpdate,
): Promise<void> {
  const isSaved =
    version === UNSAVED_PAGE_VERSION
      ? await insertPageContent(db, pageKey, content, actorId)
      : await updatePageContent(db, pageKey, content, version, actorId);
  if (!isSaved) {
    throw new AppError("Page was changed by someone else", HTTP_STATUS.CONFLICT, ErrorKey.PUBLIC_PAGE.VERSION_CONFLICT);
  }
}
