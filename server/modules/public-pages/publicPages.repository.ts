import { and, eq, sql } from "drizzle-orm";
import type { PublicPageKey } from "@shared/constants/publicPage.const";
import { pageContents, users } from "@shared/schema/index";
import type { PageContentMap } from "@shared/validation/pageContent.schema";
import type { DbExecutor } from "../../db/client";

type StoredContent = PageContentMap[PublicPageKey];

/** Kada je i ko zadnji sačuvao svaku stranicu. */
export async function findLastChanges(executor: DbExecutor) {
  return executor
    .select({
      key: pageContents.pageKey,
      at: pageContents.updatedAt,
      firstName: users.firstName,
      lastName: users.lastName,
    })
    .from(pageContents)
    .innerJoin(users, eq(users.id, pageContents.updatedBy));
}

export async function findPageContent(executor: DbExecutor, pageKey: PublicPageKey) {
  const [row] = await executor
    .select({ content: pageContents.content, version: pageContents.version })
    .from(pageContents)
    .where(eq(pageContents.pageKey, pageKey));
  return row;
}

/** Vraća `false` ako je stranicu u međuvremenu sačuvao neko drugi. */
export async function insertPageContent(
  executor: DbExecutor,
  pageKey: PublicPageKey,
  content: StoredContent,
  actorId: number,
): Promise<boolean> {
  const rows = await executor
    .insert(pageContents)
    .values({ pageKey, content, createdBy: actorId, updatedBy: actorId })
    .onConflictDoNothing({ target: pageContents.pageKey })
    .returning({ version: pageContents.version });
  return rows.length > 0;
}

/** Vraća `false` ako `version` više nije zadnja. */
export async function updatePageContent(
  executor: DbExecutor,
  pageKey: PublicPageKey,
  content: StoredContent,
  version: number,
  actorId: number,
): Promise<boolean> {
  const rows = await executor
    .update(pageContents)
    .set({ content, version: sql`${pageContents.version} + 1`, updatedBy: actorId })
    .where(and(eq(pageContents.pageKey, pageKey), eq(pageContents.version, version)))
    .returning({ version: pageContents.version });
  return rows.length > 0;
}
