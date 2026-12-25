import { z } from "zod";
import { ARTICLE_STATUS } from "../constants/article.const";
import { MAX_PAGE_SIZE } from "../constants/list.const";
import { dateParam, idSchema, listQuerySchema, optionalParam } from "./list.schema";

/** Filteri koje imaju i članci i kategorije. */
const commonFilters = {
  status: optionalParam(z.enum(ARTICLE_STATUS)),
  createdFrom: dateParam,
  createdTo: dateParam,
};

export const articleListQuerySchema = listQuerySchema.extend({ ...commonFilters, categoryId: optionalParam(idSchema) });
export type ArticleListQuery = z.infer<typeof articleListQuerySchema>;

export const articleCategoryListQuerySchema = listQuerySchema.extend(commonFilters);
export type ArticleCategoryListQuery = z.infer<typeof articleCategoryListQuerySchema>;

/** Javno: članci jedne kategorije, jer blok uvijek prikazuje samo izabranu. */
export const publicArticleListQuerySchema = z.object({
  page: listQuerySchema.shape.page,
  pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(MAX_PAGE_SIZE),
  categoryId: idSchema,
});
export type PublicArticleListQuery = z.infer<typeof publicArticleListQuerySchema>;
