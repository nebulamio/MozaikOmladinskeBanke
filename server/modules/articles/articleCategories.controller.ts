import type { Request, Response } from "express";
import type { ArticleCategoryDetails, ArticleCategoryListItem, CreatedArticleItem } from "@shared/api/articleContract";
import type { ListResponse } from "@shared/api/listContract";
import { articleCategorySchema, articleCategoryUpdateSchema } from "@shared/validation/article.schema";
import { articleCategoryListQuerySchema } from "@shared/validation/articleQuery.schema";
import { idParamsSchema } from "@shared/validation/list.schema";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import type { AuthenticatedSession } from "../auth/session.service";
import { createCategory, deleteCategory, getCategory, listCategories, updateCategory } from "./articleCategories.service";

const categoryId = (req: Request) => parseInput(idParamsSchema, req.params).id;

export async function handleList(req: Request, res: Response): Promise<void> {
  const body: ListResponse<ArticleCategoryListItem> = await listCategories(parseInput(articleCategoryListQuerySchema, req.query));
  res.json(body);
}

export async function handleDetails(req: Request, res: Response): Promise<void> {
  const body: ArticleCategoryDetails = await getCategory(categoryId(req));
  res.json(body);
}

export async function handleCreate(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const body: CreatedArticleItem = await createCategory(user.id, parseInput(articleCategorySchema, req.body));
  res.status(HTTP_STATUS.CREATED).json(body);
}

export async function handleUpdate(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  await updateCategory(user.id, categoryId(req), parseInput(articleCategoryUpdateSchema, req.body));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleDelete(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  await deleteCategory(user.id, categoryId(req));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}
