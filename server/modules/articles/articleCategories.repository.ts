import { and, eq, inArray, or, sql } from "drizzle-orm";
import type { ArticleCategoryListItem, ArticleCategoryOption } from "@shared/api/articleContract";
import { articleCategories } from "@shared/schema/index";
import type { ArticleCategoryInput } from "@shared/validation/article.schema";
import type { ArticleCategoryListQuery } from "@shared/validation/articleQuery.schema";
import type { DbExecutor, Transaction } from "../../db/client";
import { isWithinDays } from "../../db/dateRange";
import { containsFoldedText } from "../../db/search";
import { CATEGORY_ORDER, isActiveCategory } from "./articleSql";

type CategoryRow = typeof articleCategories.$inferSelect;

export async function findCategories(
  executor: DbExecutor,
  { page, pageSize, q, status, createdFrom, createdTo }: ArticleCategoryListQuery,
): Promise<{ items: ArticleCategoryListItem[]; total: number }> {
  const where = and(
    isActiveCategory,
    q === undefined
      ? undefined
      : or(containsFoldedText(articleCategories.name, q), containsFoldedText(articleCategories.slug, q)),
    status === undefined ? undefined : eq(articleCategories.status, status),
    isWithinDays(articleCategories.createdAt, createdFrom, createdTo),
  );
  const [rows, total] = await Promise.all([
    executor
      .select({
        id: articleCategories.id,
        name: articleCategories.name,
        slug: articleCategories.slug,
        icon: articleCategories.icon,
        status: articleCategories.status,
        sortOrder: articleCategories.sortOrder,
        createdAt: articleCategories.createdAt,
      })
      .from(articleCategories)
      .where(where)
      .orderBy(...CATEGORY_ORDER)
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    executor.$count(articleCategories, where),
  ]);
  return { items: rows.map(({ createdAt, ...row }) => ({ ...row, createdAt: createdAt.toISOString() })), total };
}

/** Sve kategorije, i neobjavljene, za formu članka i filter liste. */
export function findCategoryOptions(executor: DbExecutor): Promise<ArticleCategoryOption[]> {
  return executor
    .select({ id: articleCategories.id, name: articleCategories.name, status: articleCategories.status })
    .from(articleCategories)
    .where(isActiveCategory)
    .orderBy(...CATEGORY_ORDER);
}

export async function findCategory(executor: DbExecutor, categoryId: number): Promise<CategoryRow | undefined> {
  const [category] = await executor
    .select()
    .from(articleCategories)
    .where(and(eq(articleCategories.id, categoryId), isActiveCategory));
  return category;
}

export async function countActiveCategories(executor: DbExecutor, categoryIds: readonly number[]): Promise<number> {
  if (categoryIds.length === 0) return 0;
  return executor.$count(articleCategories, and(inArray(articleCategories.id, [...categoryIds]), isActiveCategory));
}

export async function insertCategory(tx: Transaction, input: ArticleCategoryInput, actorId: number): Promise<number> {
  const [created] = await tx
    .insert(articleCategories)
    .values({ ...input, createdBy: actorId, updatedBy: actorId })
    .returning({ id: articleCategories.id });
  if (!created) throw new Error("Article category insert returned no row");
  return created.id;
}

/** Vraća `false` ako kategorije nema ili `version` više nije zadnja. */
export async function updateCategoryRow(
  executor: DbExecutor,
  categoryId: number,
  input: ArticleCategoryInput,
  version: number,
  actorId: number,
): Promise<boolean> {
  const rows = await executor
    .update(articleCategories)
    .set({ ...input, version: sql`${articleCategories.version} + 1`, updatedBy: actorId })
    .where(and(eq(articleCategories.id, categoryId), eq(articleCategories.version, version), isActiveCategory))
    .returning({ id: articleCategories.id });
  return rows.length > 0;
}

/** Red i veze s člancima ostaju; vraća `false` ako kategorije nema ili je već obrisana. */
export async function markCategoryDeleted(executor: DbExecutor, categoryId: number, actorId: number): Promise<boolean> {
  const rows = await executor
    .update(articleCategories)
    .set({ deletedAt: sql`now()`, deletedBy: actorId })
    .where(and(eq(articleCategories.id, categoryId), isActiveCategory))
    .returning({ id: articleCategories.id });
  return rows.length > 0;
}
