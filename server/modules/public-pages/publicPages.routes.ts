import { ACTION } from "@shared/access/catalog";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { actionRoute, publicRoute, type RouteDefinition } from "../../http/route";
import * as controller from "./publicPages.controller";

export const publicPagesRoutes: readonly RouteDefinition[] = [
  actionRoute("get", API_ROUTES.PUBLIC_PAGES.LIST, ACTION.PUBLIC_PAGES_VIEW, controller.handleList),
  publicRoute("get", API_ROUTES.PUBLIC_PAGES.CONTENT, controller.handleContent),
  actionRoute("get", API_ROUTES.PUBLIC_PAGES.DRAFT, ACTION.PUBLIC_PAGES_EDIT, controller.handleDraft),
  actionRoute("put", API_ROUTES.PUBLIC_PAGES.CONTENT, ACTION.PUBLIC_PAGES_EDIT, controller.handleSave),
];
