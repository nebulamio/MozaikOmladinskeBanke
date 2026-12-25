import { and, asc } from "drizzle-orm";
import type { PublicArticle, PublicArticleCategory } from "@shared/api/articleContract";
import { articleCategories, articles } from "@shared/schema/index";
import type { PublicArticleListQuery } from "@shared/validation/articleQuery.schema";
import type { DbExecutor } from "../../db/client";
import { toPageImage } from "../images/pageImage";
import { isInCategory } from "./articles.repository";
import { CATEGORY_ORDER, imageColumns, isPublicArticle, isPublicCategory } from "./articleSql";

export function findPublicCategories(executor: DbExecutor): Promise<PublicArticleCategory[]> {
  return executor
    .select({
      id: articleCategories.id,
      name: articleCategories.name,
      description: articleCategories.description,
      icon: articleCategories.icon,
    })
    .from(articleCategories)
    .where(isPublicCategory)
    .orderBy(...CATEGORY_ORDER);
}

/** Objavljeni članci objavljene kategorije, od najstarijeg, kao u starom sistemu. */
export async function findPublicArticles(
  executor: DbExecutor,
  { page, pageSize, categoryId }: PublicArticleListQuery,
): Promise<{ items: PublicArticle[]; total: number }> {
  const where = and(isPublicArticle, isInCategory(executor, categoryId, isPublicCategory));
  const [rows, total] = await Promise.all([
    executor
      .select({
        id: articles.id,
        slug: articles.slug,
        title: articles.title,
        shortDescription: articles.shortDescription,
        ...imageColumns,
      })
      .from(articles)
      .where(where)
      .orderBy(asc(articles.createdAt), asc(articles.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    executor.$count(articles, where),
  ]);
  const items = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    shortDescription: row.shortDescription,
    image: toPageImage(row),
  }));
  return { items, total };
}
