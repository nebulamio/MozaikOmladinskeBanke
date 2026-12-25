import type { PublicArticle, PublicArticleCategory } from "@shared/api/articleContract";
import type { ListResponse } from "@shared/api/listContract";
import type { PublicArticleListQuery } from "@shared/validation/articleQuery.schema";
import { db } from "../../db/client";
import { findPublicArticles, findPublicCategories } from "./publicArticles.repository";

export const listPublicCategories = (): Promise<PublicArticleCategory[]> => findPublicCategories(db);

export async function listPublicArticles(query: PublicArticleListQuery): Promise<ListResponse<PublicArticle>> {
  const { items, total } = await findPublicArticles(db, query);
  return { items, total, page: query.page, pageSize: query.pageSize };
}
