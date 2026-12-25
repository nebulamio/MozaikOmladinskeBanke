import type {
  ArticleCategoryDetails,
  ArticleCategoryListItem,
  ArticleCategoryOption,
  CreatedArticleItem,
} from "@shared/api/articleContract";
import type { ListResponse } from "@shared/api/listContract";
import { ARTICLE_CATEGORIES_NAME_UNIQUE, ARTICLE_CATEGORIES_SLUG_UNIQUE } from "@shared/schema/articles.table";
import type { ArticleCategoryInput, ArticleCategoryUpdate } from "@shared/validation/article.schema";
import type { ArticleCategoryListQuery } from "@shared/validation/articleQuery.schema";
import { db } from "../../db/client";
import { transactUnique } from "../../db/transactUnique";
import {
  findCategories,
  findCategory,
  findCategoryOptions,
  insertCategory,
  markCategoryDeleted,
  updateCategoryRow,
} from "./articleCategories.repository";
import { categoryNameTaken, categoryNotFound, categorySlugTaken, categoryVersionConflict } from "./articlesErrors";

const UNIQUE_ERRORS = {
  [ARTICLE_CATEGORIES_NAME_UNIQUE]: categoryNameTaken,
  [ARTICLE_CATEGORIES_SLUG_UNIQUE]: categorySlugTaken,
};

export async function listCategories(query: ArticleCategoryListQuery): Promise<ListResponse<ArticleCategoryListItem>> {
  const { items, total } = await findCategories(db, query);
  return { items, total, page: query.page, pageSize: query.pageSize };
}

export const listCategoryOptions = (): Promise<ArticleCategoryOption[]> => findCategoryOptions(db);

export async function getCategory(categoryId: number): Promise<ArticleCategoryDetails> {
  const category = await findCategory(db, categoryId);
  if (!category) throw categoryNotFound();
  const { id, version, name, slug, description, icon, status, sortOrder } = category;
  return { id, version, name, slug, description, icon, status, sortOrder };
}

export function createCategory(actorId: number, input: ArticleCategoryInput): Promise<CreatedArticleItem> {
  return transactUnique(UNIQUE_ERRORS, async (tx) => ({ id: await insertCategory(tx, input, actorId) }));
}

export async function updateCategory(
  actorId: number,
  categoryId: number,
  { version, ...input }: ArticleCategoryUpdate,
): Promise<void> {
  const isUpdated = await transactUnique(UNIQUE_ERRORS, (tx) => updateCategoryRow(tx, categoryId, input, version, actorId));
  if (isUpdated) return;
  throw (await findCategory(db, categoryId)) ? categoryVersionConflict() : categoryNotFound();
}

export async function deleteCategory(actorId: number, categoryId: number): Promise<void> {
  if (!(await markCategoryDeleted(db, categoryId, actorId))) throw categoryNotFound();
}
