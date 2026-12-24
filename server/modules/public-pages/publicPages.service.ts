import { pagesOf, type PageScreenKey } from "@shared/access/publicPageAccess";
import type { PageContentResponse, PageContentUpdate, PageDraftResponse, PublicPageListItem } from "@shared/api/publicPageContract";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { UNSAVED_PAGE_VERSION, type PublicPageKey } from "@shared/constants/publicPage.const";
import { withoutHiddenBlocks } from "@shared/validation/pageBlock.schema";
import { collectPageImageIds, PAGE_CONTENT_SCHEMA } from "@shared/validation/pageContent.schema";
import { db } from "../../db/client";
import { AppError } from "../../errors/AppError";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { requireImages } from "../images/images.service";
import { findLastChanges, findPageContent, insertPageContent, updatePageContent } from "./publicPages.repository";

export async function listPages(screen: PageScreenKey): Promise<PublicPageListItem[]> {
  const changes = new Map((await findLastChanges(db)).map(({ key, ...change }) => [key, change]));
  return pagesOf(screen).map((key) => {
    const change = changes.get(key);
    return { key, lastChange: change ? { ...change, at: change.at.toISOString() } : null };
  });
}

/** `null` = sadržaj je sačuvan prije izmjene sheme i više joj ne odgovara. */
function readSavedContent(pageKey: PublicPageKey, saved: unknown) {
  const parsed = PAGE_CONTENT_SCHEMA[pageKey].safeParse(saved);
  if (parsed.success) return parsed.data;
  const places = parsed.error.issues.map(({ path }) => path.join(".")).join(", ");
  console.error(`Saved content of page "${pageKey}" does not match its schema: ${places}`);
  return null;
}

/** Javno: bez sakrivenih blokova. Nečitljiv sadržaj ne ruši stranicu, nego se prikazuje početni tekst. */
export async function getPageContent(pageKey: PublicPageKey): Promise<PageContentResponse> {
  const saved = await findPageContent(db, pageKey);
  return { content: saved ? withoutHiddenBlocks(readSavedContent(pageKey, saved.content)) : null };
}

export async function getPageDraft(pageKey: PublicPageKey): Promise<PageDraftResponse> {
  const saved = await findPageContent(db, pageKey);
  if (!saved) return { content: null, version: UNSAVED_PAGE_VERSION };
  const content = readSavedContent(pageKey, saved.content);
  // Od početnog teksta se ne kreće, jer bi čuvanje prepisalo ono što već postoji.
  if (!content) {
    throw new AppError(
      "Saved page content is unreadable",
      HTTP_STATUS.CONFLICT,
      ErrorKey.PUBLIC_PAGE.CONTENT_UNREADABLE,
    );
  }
  return { content, version: saved.version };
}

export async function savePageContent(
  actorId: number,
  pageKey: PublicPageKey,
  { content, version }: PageContentUpdate,
): Promise<void> {
  await requireImages(collectPageImageIds(content));
  const isSaved =
    version === UNSAVED_PAGE_VERSION
      ? await insertPageContent(db, pageKey, content, actorId)
      : await updatePageContent(db, pageKey, content, version, actorId);
  if (!isSaved) {
    throw new AppError("Page was changed by someone else", HTTP_STATUS.CONFLICT, ErrorKey.PUBLIC_PAGE.VERSION_CONFLICT);
  }
}
