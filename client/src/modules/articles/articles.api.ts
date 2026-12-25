import type {
  ArticleCategoryDetails,
  ArticleCategoryListItem,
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
import { API_ROUTES, withId, withSlug } from "@shared/constants/apiRoutes.const";
import type {
  ArticleCategoryInput,
  ArticleCategoryUpdate,
  ArticleInput,
  ArticlePageUpdate,
  ArticleUpdate,
} from "@shared/validation/article.schema";
import type { ArticleCategoryListQuery, ArticleListQuery, PublicArticleListQuery } from "@shared/validation/articleQuery.schema";
import { apiDelete, apiGet, apiPost, apiPut } from "../../api/apiClient";

const { LIST, DETAILS, PAGE, DRAFT, CATEGORY_OPTIONS } = API_ROUTES.ARTICLES;
const CATEGORIES = API_ROUTES.ARTICLE_CATEGORIES;
const PUBLIC = API_ROUTES.PUBLIC_ARTICLES;

export const fetchArticles = (query: Partial<ArticleListQuery>) => apiGet<ListResponse<ArticleListItem>>(LIST, query);
export const fetchArticle = (id: number) => apiGet<ArticleDetails>(withId(DETAILS, id));
export const createArticle = (input: ArticleInput) => apiPost<CreatedArticleItem>(LIST, input);
export const updateArticle = (id: number, input: ArticleUpdate) => apiPut(withId(DETAILS, id), input);
export const deleteArticle = (id: number) => apiDelete(withId(DETAILS, id));
export const fetchArticleCategoryOptions = () => apiGet<ArticleCategoryOption[]>(CATEGORY_OPTIONS);

export const fetchCategories = (query: Partial<ArticleCategoryListQuery>) =>
  apiGet<ListResponse<ArticleCategoryListItem>>(CATEGORIES.LIST, query);
export const fetchCategory = (id: number) => apiGet<ArticleCategoryDetails>(withId(CATEGORIES.DETAILS, id));
export const createCategory = (input: ArticleCategoryInput) => apiPost<CreatedArticleItem>(CATEGORIES.LIST, input);
export const updateCategory = (id: number, input: ArticleCategoryUpdate) => apiPut(withId(CATEGORIES.DETAILS, id), input);
export const deleteCategory = (id: number) => apiDelete(withId(CATEGORIES.DETAILS, id));

export const fetchArticleDraft = (slug: string) => apiGet<ArticleDraft>(withSlug(DRAFT, slug));
export const saveArticlePage = (id: number, input: ArticlePageUpdate) => apiPut(withId(PAGE, id), input);

export const fetchPublicArticles = (query: PublicArticleListQuery) => apiGet<ListResponse<PublicArticle>>(PUBLIC.LIST, query);
export const fetchPublicArticle = (slug: string) => apiGet<PublicArticleDetails>(withSlug(PUBLIC.DETAILS, slug));
export const fetchPublicArticleCategories = () => apiGet<PublicArticleCategory[]>(PUBLIC.CATEGORIES);
