import { and, eq, sql, type SQL } from "drizzle-orm";
import { articlePages, articles } from "@shared/schema/index";
import type { BlockPageContent } from "@shared/validation/pageContent.schema";
import type { DbExecutor } from "../../db/client";
import { toPageImage } from "../images/pageImage";
import { imageColumns, isActiveArticle, isPublicArticle } from "./articleSql";

/** Članak na adresi `slug` koji ispunjava uslov, sa sačuvanim tekstom ako ga ima. */
async function findArticleWithPage(executor: DbExecutor, slug: string, condition: SQL | undefined) {
  const [row] = await executor
    .select({
      id: articles.id,
      slug: articles.slug,
      title: articles.title,
      shortDescription: articles.shortDescription,
      status: articles.status,
      ...imageColumns,
      content: articlePages.content,
      contentVersion: articlePages.version,
    })
    .from(articles)
    .leftJoin(articlePages, eq(articlePages.articleId, articles.id))
    .where(and(eq(articles.slug, slug), condition));
  return row && { ...row, image: toPageImage(row) };
}

export const findPublicArticleWithPage = (executor: DbExecutor, slug: string) =>
  findArticleWithPage(executor, slug, isPublicArticle);

/** Članak bilo kojeg statusa. */
export const findActiveArticleWithPage = (executor: DbExecutor, slug: string) =>
  findArticleWithPage(executor, slug, isActiveArticle);

/** Vraća `false` ako je tekst u međuvremenu sačuvao neko drugi. */
export async function insertArticlePage(
  executor: DbExecutor,
  articleId: number,
  content: BlockPageContent,
  actorId: number,
): Promise<boolean> {
  const rows = await executor
    .insert(articlePages)
    .values({ articleId, content, createdBy: actorId, updatedBy: actorId })
    .onConflictDoNothing({ target: articlePages.articleId })
    .returning({ version: articlePages.version });
  return rows.length > 0;
}

/** Vraća `false` ako `version` više nije zadnja. */
export async function updateArticlePage(
  executor: DbExecutor,
  articleId: number,
  content: BlockPageContent,
  version: number,
  actorId: number,
): Promise<boolean> {
  const rows = await executor
    .update(articlePages)
    .set({ content, version: sql`${articlePages.version} + 1`, updatedBy: actorId })
    .where(and(eq(articlePages.articleId, articleId), eq(articlePages.version, version)))
    .returning({ version: articlePages.version });
  return rows.length > 0;
}
