import type { ArticleDetails, ArticleListItem, CreatedArticleItem } from "@shared/api/articleContract";
import type { ListResponse } from "@shared/api/listContract";
import { ARTICLES_SLUG_UNIQUE } from "@shared/schema/articles.table";
import type { ArticleInput, ArticleUpdate } from "@shared/validation/article.schema";
import type { ArticleListQuery } from "@shared/validation/articleQuery.schema";
import { db, type DbExecutor } from "../../db/client";
import { transactUnique } from "../../db/transactUnique";
import { requireUploadedImage } from "../images/images.service";
import { toPageImage } from "../images/pageImage";
import { countActiveCategories } from "./articleCategories.repository";
import { articleCategoryUnavailable, articleNotFound, articleSlugTaken, articleVersionConflict } from "./articlesErrors";
import {
  findArticle,
  findArticleCategoryIds,
  findArticles,
  insertArticle,
  markArticleDeleted,
  replaceArticleCategories,
  updateArticleRow,
  type ArticleValues,
} from "./articles.repository";

const UNIQUE_ERRORS = { [ARTICLES_SLUG_UNIQUE]: articleSlugTaken };

export async function listArticles(query: ArticleListQuery): Promise<ListResponse<ArticleListItem>> {
  const { items, total } = await findArticles(db, query);
  return { items, total, page: query.page, pageSize: query.pageSize };
}

export async function getArticle(articleId: number): Promise<ArticleDetails> {
  // Verzija se čita prva: ako neko sačuva između upita, čuvanje sa starom verzijom se odbija.
  const article = await findArticle(db, articleId);
  if (!article) throw articleNotFound();
  const categoryIds = await findArticleCategoryIds(db, articleId);
  const { id, version, title, slug, shortDescription, status } = article;
  return { id, version, title, slug, shortDescription, status, image: toPageImage(article), categoryIds };
}

const toValues = ({ title, slug, shortDescription, status, image }: ArticleInput): ArticleValues => ({
  title,
  slug,
  shortDescription,
  status,
  imageId: image?.id ?? null,
  imageWidth: image?.width ?? null,
  imageHeight: image?.height ?? null,
});

async function requireCategories(executor: DbExecutor, categoryIds: readonly number[]): Promise<void> {
  if ((await countActiveCategories(executor, categoryIds)) !== categoryIds.length) throw articleCategoryUnavailable();
}

export async function createArticle(actorId: number, input: ArticleInput): Promise<CreatedArticleItem> {
  if (input.image) await requireUploadedImage(input.image.id);
  return transactUnique(UNIQUE_ERRORS, async (tx) => {
    await requireCategories(tx, input.categoryIds);
    const id = await insertArticle(tx, toValues(input), actorId);
    await replaceArticleCategories(tx, id, input.categoryIds, actorId);
    return { id };
  });
}

export async function updateArticle(actorId: number, articleId: number, { version, ...input }: ArticleUpdate): Promise<void> {
  if (input.image) await requireUploadedImage(input.image.id);
  const isUpdated = await transactUnique(UNIQUE_ERRORS, async (tx) => {
    // Prvo red članka: njegovo zaključavanje drži drugu izmjenu istog članka dok ova ne završi.
    if (!(await updateArticleRow(tx, articleId, toValues(input), version, actorId))) return false;
    await requireCategories(tx, input.categoryIds);
    await replaceArticleCategories(tx, articleId, input.categoryIds, actorId);
    return true;
  });
  if (isUpdated) return;
  throw (await findArticle(db, articleId)) ? articleVersionConflict() : articleNotFound();
}

export async function deleteArticle(actorId: number, articleId: number): Promise<void> {
  if (!(await markArticleDeleted(db, articleId, actorId))) throw articleNotFound();
}
