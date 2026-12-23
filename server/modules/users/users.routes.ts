import { ACTION } from "@shared/access/catalog";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { actionRoute, type RouteDefinition } from "../../http/route";
import * as controller from "./users.controller";

export const usersRoutes: readonly RouteDefinition[] = [
  actionRoute("get", API_ROUTES.USERS.LIST, ACTION.USERS_VIEW, controller.handleList),
  actionRoute("get", API_ROUTES.USERS.DETAILS, ACTION.USERS_VIEW, controller.handleDetails),
  actionRoute("post", API_ROUTES.USERS.SUSPEND, ACTION.USERS_SUSPEND, controller.handleSuspend),
  actionRoute("post", API_ROUTES.USERS.ACTIVATE, ACTION.USERS_SUSPEND, controller.handleActivate),
];
