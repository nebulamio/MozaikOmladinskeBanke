import type { ArticleDraft, PublicArticleDetails } from "@shared/api/articleContract";
import { UNSAVED_PAGE_VERSION } from "@shared/constants/publicPage.const";
import type { ArticlePageUpdate } from "@shared/validation/article.schema";
import { withoutHiddenBlocks } from "@shared/validation/pageBlock.schema";
import { blockPageSchema, collectPageImageIds, type BlockPageContent } from "@shared/validation/pageContent.schema";
import { db } from "../../db/client";
import { requireImages } from "../images/images.service";
import { readSavedPage } from "../public-pages/readSavedPage";
import { findArticleWithPage, insertArticlePage, updateArticlePage } from "./articlePage.repository";
import { findArticle } from "./articles.repository";
import { articleNotFound, articlePageUnreadable, articlePageVersionConflict } from "./articlesErrors";
import { isActiveArticle, isPublicArticle } from "./articleSql";

const readContent = (articleId: number, saved: unknown): BlockPageContent | null =>
  readSavedPage(blockPageSchema, `article ${articleId}`, saved);

/** Javno: samo objavljen članak, bez sakrivenih blokova. Nečitljiv tekst ne ruši stranicu, nego se prikazuje kao da ga nema. */
export async function getPublicArticle(slug: string): Promise<PublicArticleDetails> {
  const article = await findArticleWithPage(db, slug, isPublicArticle);
  if (!article) throw articleNotFound();
  const { id, title, shortDescription, content } = article;
  return {
    id,
    slug: article.slug,
    title,
    shortDescription,
    content: content && withoutHiddenBlocks(readContent(id, content)),
  };
}

export async function getArticleDraft(slug: string): Promise<ArticleDraft> {
  const article = await findArticleWithPage(db, slug, isActiveArticle);
  if (!article) throw articleNotFound();
  const { id, title, shortDescription, status, content: saved, contentVersion } = article;
  const content = saved && readContent(id, saved);
  // Od prazne stranice se ne kreće, jer bi čuvanje prepisalo ono što već postoji.
  if (saved && !content) throw articlePageUnreadable();
  return {
    id,
    slug: article.slug,
    title,
    shortDescription,
    status,
    content,
    contentVersion: contentVersion ?? UNSAVED_PAGE_VERSION,
  };
}

export async function saveArticlePage(actorId: number, articleId: number, { content, version }: ArticlePageUpdate): Promise<void> {
  if (!(await findArticle(db, articleId))) throw articleNotFound();
  await requireImages(collectPageImageIds(content));
  const isSaved =
    version === UNSAVED_PAGE_VERSION
      ? await insertArticlePage(db, articleId, content, actorId)
      : await updateArticlePage(db, articleId, content, version, actorId);
  if (!isSaved) throw articlePageVersionConflict();
}

/** SEO podaci članka za zaglavlje stranice; `undefined` = objavljenog članka na toj adresi nema. */
export async function findArticleHeadData(slug: string) {
  const article = await findArticleWithPage(db, slug, isPublicArticle);
  if (!article) return undefined;
  const { id, title, shortDescription, image, content } = article;
  return { slug: article.slug, title, shortDescription, image, seo: content && (readContent(id, content)?.seo ?? null) };
}
