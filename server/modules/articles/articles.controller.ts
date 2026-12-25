import type { Request, Response } from "express";
import type {
  ArticleCategoryOption,
  ArticleDetails,
  ArticleDraft,
  ArticleListItem,
  CreatedArticleItem,
  PublicArticle,
  PublicArticleCategory,
  PublicArticleDetails,
} from "@shared/api/articleContract";
import type { ListResponse } from "@shared/api/listContract";
import { articlePageUpdateSchema, articleSchema, articleUpdateSchema } from "@shared/validation/article.schema";
import { articleListQuerySchema, publicArticleListQuerySchema } from "@shared/validation/articleQuery.schema";
import { idParamsSchema } from "@shared/validation/list.schema";
import { slugParamsSchema } from "@shared/validation/slug.schema";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import type { AuthenticatedSession } from "../auth/session.service";
import { listCategoryOptions } from "./articleCategories.service";
import { getArticleDraft, getPublicArticle, saveArticlePage } from "./articlePage.service";
import { articleNotFound } from "./articlesErrors";
import { createArticle, deleteArticle, getArticle, listArticles, updateArticle } from "./articles.service";
import { listPublicArticles, listPublicCategories } from "./publicArticles.service";

const articleId = (req: Request) => parseInput(idParamsSchema, req.params).id;

/** Adresa neispravnog oblika nije ničiji članak, pa posjetilac vidi „Stranica ne postoji“. */
function readArticleSlug(req: Request): string {
  const params = slugParamsSchema.safeParse(req.params);
  if (!params.success) throw articleNotFound();
  return params.data.slug;
}

export async function handleList(req: Request, res: Response): Promise<void> {
  const body: ListResponse<ArticleListItem> = await listArticles(parseInput(articleListQuerySchema, req.query));
  res.json(body);
}

export async function handleDetails(req: Request, res: Response): Promise<void> {
  const body: ArticleDetails = await getArticle(articleId(req));
  res.json(body);
}

export async function handleCreate(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const body: CreatedArticleItem = await createArticle(user.id, parseInput(articleSchema, req.body));
  res.status(HTTP_STATUS.CREATED).json(body);
}

export async function handleUpdate(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  await updateArticle(user.id, articleId(req), parseInput(articleUpdateSchema, req.body));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleDelete(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  await deleteArticle(user.id, articleId(req));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleCategoryOptions(_req: Request, res: Response): Promise<void> {
  const body: ArticleCategoryOption[] = await listCategoryOptions();
  res.json(body);
}

export async function handleDraft(req: Request, res: Response): Promise<void> {
  const body: ArticleDraft = await getArticleDraft(readArticleSlug(req));
  res.json(body);
}

export async function handlePageSave(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  await saveArticlePage(user.id, articleId(req), parseInput(articlePageUpdateSchema, req.body));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handlePublicList(req: Request, res: Response): Promise<void> {
  const body: ListResponse<PublicArticle> = await listPublicArticles(parseInput(publicArticleListQuerySchema, req.query));
  res.json(body);
}

export async function handlePublicCategories(_req: Request, res: Response): Promise<void> {
  const body: PublicArticleCategory[] = await listPublicCategories();
  res.json(body);
}

export async function handlePublicDetails(req: Request, res: Response): Promise<void> {
  const body: PublicArticleDetails = await getPublicArticle(readArticleSlug(req));
  res.json(body);
}
