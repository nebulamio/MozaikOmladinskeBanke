import { and, desc, eq, exists, inArray, notInArray, or, sql, type SQL } from "drizzle-orm";
import type { ArticleListItem } from "@shared/api/articleContract";
import type { auditColumns, softDeleteColumns } from "@shared/schema/audit";
import { articleCategories, articleCategoryLinks, articles } from "@shared/schema/index";
import type { ArticleListQuery } from "@shared/validation/articleQuery.schema";
import type { DbExecutor, Transaction } from "../../db/client";
import { isWithinDays } from "../../db/dateRange";
import { containsFoldedText } from "../../db/search";
import { CATEGORY_ORDER, isActiveArticle, isActiveCategory } from "./articleSql";

type ArticleRow = typeof articles.$inferSelect;
type AuditField = keyof ReturnType<typeof auditColumns> | keyof ReturnType<typeof softDeleteColumns>;
/** Kolone koje upisuje forma članka. */
export type ArticleValues = Omit<typeof articles.$inferInsert, "id" | "version" | AuditField>;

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

export async function findArticles(
  executor: DbExecutor,
  { page, pageSize, q, status, categoryId, createdFrom, createdTo }: ArticleListQuery,
): Promise<{ items: ArticleListItem[]; total: number }> {
  const where = and(
    isActiveArticle,
    q === undefined ? undefined : or(containsFoldedText(articles.title, q), containsFoldedText(articles.slug, q)),
    status === undefined ? undefined : eq(articles.status, status),
    categoryId === undefined ? undefined : isInCategory(executor, categoryId, isActiveCategory),
    isWithinDays(articles.createdAt, createdFrom, createdTo),
  );
  const [rows, total] = await Promise.all([
    executor
      .select({
        id: articles.id,
        title: articles.title,
        slug: articles.slug,
        status: articles.status,
        createdAt: articles.createdAt,
      })
      .from(articles)
      .where(where)
      .orderBy(desc(articles.createdAt), desc(articles.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    executor.$count(articles, where),
  ]);
  const categoriesOf = await findCategoriesOf(executor, rows.map(({ id }) => id));
  const items = rows.map(({ createdAt, ...row }) => ({
    ...row,
    categories: categoriesOf.get(row.id) ?? [],
    createdAt: createdAt.toISOString(),
  }));
  return { items, total };
}

/** Kategorije više članaka jednim upitom. */
async function findCategoriesOf(executor: DbExecutor, articleIds: readonly number[]): Promise<Map<number, ArticleListItem["categories"]>> {
  const byArticle = new Map<number, ArticleListItem["categories"]>();
  if (articleIds.length === 0) return byArticle;
  const rows = await executor
    .select({ articleId: articleCategoryLinks.articleId, id: articleCategories.id, name: articleCategories.name })
    .from(articleCategoryLinks)
    .innerJoin(articleCategories, eq(articleCategories.id, articleCategoryLinks.categoryId))
    .where(and(inArray(articleCategoryLinks.articleId, [...articleIds]), isActiveCategory))
    .orderBy(...CATEGORY_ORDER);
  for (const { articleId, ...category } of rows) {
    byArticle.set(articleId, [...(byArticle.get(articleId) ?? []), category]);
  }
  return byArticle;
}

export async function findArticle(executor: DbExecutor, articleId: number): Promise<ArticleRow | undefined> {
  const [article] = await executor.select().from(articles).where(and(eq(articles.id, articleId), isActiveArticle));
  return article;
}

export async function findArticleCategoryIds(executor: DbExecutor, articleId: number): Promise<number[]> {
  return ((await findCategoriesOf(executor, [articleId])).get(articleId) ?? []).map(({ id }) => id);
}

export async function insertArticle(tx: Transaction, values: ArticleValues, actorId: number): Promise<number> {
  const [created] = await tx
    .insert(articles)
    .values({ ...values, createdBy: actorId, updatedBy: actorId })
    .returning({ id: articles.id });
  if (!created) throw new Error("Article insert returned no row");
  return created.id;
}

/** Vraća `false` ako članka nema ili `version` više nije zadnja. */
export async function updateArticleRow(
  executor: DbExecutor,
  articleId: number,
  values: ArticleValues,
  version: number,
  actorId: number,
): Promise<boolean> {
  const rows = await executor
    .update(articles)
    .set({ ...values, version: sql`${articles.version} + 1`, updatedBy: actorId })
    .where(and(eq(articles.id, articleId), eq(articles.version, version), isActiveArticle))
    .returning({ id: articles.id });
  return rows.length > 0;
}

/** Red ostaje; vraća `false` ako članka nema ili je već obrisan. */
export async function markArticleDeleted(executor: DbExecutor, articleId: number, actorId: number): Promise<boolean> {
  const rows = await executor
    .update(articles)
    .set({ deletedAt: sql`now()`, deletedBy: actorId })
    .where(and(eq(articles.id, articleId), isActiveArticle))
    .returning({ id: articles.id });
  return rows.length > 0;
}

/** Kategorije članka postaju tačno `categoryIds`: skinute se brišu, a nove dodaju. Veza s obrisanom kategorijom ostaje. */
export async function replaceArticleCategories(
  tx: Transaction,
  articleId: number,
  categoryIds: readonly number[],
  actorId: number,
): Promise<void> {
  const activeCategoryIds = tx.select({ id: articleCategories.id }).from(articleCategories).where(isActiveCategory);
  await tx
    .delete(articleCategoryLinks)
    .where(
      and(
        eq(articleCategoryLinks.articleId, articleId),
        notInArray(articleCategoryLinks.categoryId, [...categoryIds]),
        inArray(articleCategoryLinks.categoryId, activeCategoryIds),
      ),
    );
  if (categoryIds.length === 0) return;
  await tx
    .insert(articleCategoryLinks)
    .values(categoryIds.map((categoryId) => ({ articleId, categoryId, createdBy: actorId })))
    .onConflictDoNothing();
}
