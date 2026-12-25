import { ACTION } from "@shared/access/catalog";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { actionRoute, publicRoute, type RouteDefinition } from "../../http/route";
import * as categoriesController from "./articleCategories.controller";
import * as controller from "./articles.controller";

const { LIST, DETAILS, PAGE, DRAFT, CATEGORY_OPTIONS } = API_ROUTES.ARTICLES;
const CATEGORIES = API_ROUTES.ARTICLE_CATEGORIES;
const PUBLIC = API_ROUTES.PUBLIC_ARTICLES;

/** Članci nemaju opseg banke: ko ima akciju, ima je za svaki članak. Javne rute daju samo objavljeno. */
export const articlesRoutes: readonly RouteDefinition[] = [
  actionRoute("get", LIST, ACTION.ARTICLES_VIEW, controller.handleList),
  actionRoute("post", LIST, ACTION.ARTICLES_EDIT, controller.handleCreate),
  actionRoute("get", DETAILS, ACTION.ARTICLES_VIEW, controller.handleDetails),
  actionRoute("put", DETAILS, ACTION.ARTICLES_EDIT, controller.handleUpdate),
  actionRoute("delete", DETAILS, ACTION.ARTICLES_DELETE, controller.handleDelete),
  actionRoute("put", PAGE, ACTION.ARTICLES_EDIT, controller.handlePageSave),
  actionRoute("get", DRAFT, ACTION.ARTICLES_VIEW, controller.handleDraft),
  // Filter liste i forma članka, pa ekran Kategorije za to ne treba.
  actionRoute("get", CATEGORY_OPTIONS, ACTION.ARTICLES_VIEW, controller.handleCategoryOptions),
  actionRoute("get", CATEGORIES.LIST, ACTION.ARTICLE_CATEGORIES_VIEW, categoriesController.handleList),
  actionRoute("post", CATEGORIES.LIST, ACTION.ARTICLE_CATEGORIES_EDIT, categoriesController.handleCreate),
  actionRoute("get", CATEGORIES.DETAILS, ACTION.ARTICLE_CATEGORIES_VIEW, categoriesController.handleDetails),
  actionRoute("put", CATEGORIES.DETAILS, ACTION.ARTICLE_CATEGORIES_EDIT, categoriesController.handleUpdate),
  actionRoute("delete", CATEGORIES.DETAILS, ACTION.ARTICLE_CATEGORIES_DELETE, categoriesController.handleDelete),
  publicRoute("get", PUBLIC.LIST, controller.handlePublicList),
  publicRoute("get", PUBLIC.CATEGORIES, controller.handlePublicCategories),
  publicRoute("get", PUBLIC.DETAILS, controller.handlePublicDetails),
];
