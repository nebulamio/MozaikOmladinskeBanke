import { and, asc, eq, exists, sql, type SQL } from "drizzle-orm";
import { ARTICLE_STATUS } from "@shared/constants/article.const";
import { isNotDeleted } from "@shared/schema/audit";
import { articleCategories, articleCategoryLinks, articles } from "@shared/schema/index";
import type { DbExecutor } from "../../db/client";

export const isActiveArticle = isNotDeleted(articles.deletedAt);
export const isActiveCategory = isNotDeleted(articleCategories.deletedAt);

/** Ono što smije vidjeti posjetilac. */
export const isPublicArticle = and(isActiveArticle, eq(articles.status, ARTICLE_STATUS.PUBLISHED));
export const isPublicCategory = and(isActiveCategory, eq(articleCategories.status, ARTICLE_STATUS.PUBLISHED));

/** Redoslijed kategorija svuda gdje se prikazuju; kod istog broja prva je starija. */
export const CATEGORY_ORDER = [asc(articleCategories.sortOrder), asc(articleCategories.createdAt), asc(articleCategories.id)];

export const imageColumns = { imageId: articles.imageId, imageWidth: articles.imageWidth, imageHeight: articles.imageHeight };

/** Članak je u kategoriji koja postoji i ispunjava uslov. */
export function isInCategory(executor: DbExecutor, categoryId: number, condition: SQL | undefined): SQL {
  return exists(
    executor
      .select({ found: sql`1` })
      .from(articleCategoryLinks)
      .innerJoin(articleCategories, eq(articleCategories.id, articleCategoryLinks.categoryId))
      .where(and(eq(articleCategoryLinks.articleId, articles.id), eq(articleCategoryLinks.categoryId, categoryId), condition)),
  );
}
