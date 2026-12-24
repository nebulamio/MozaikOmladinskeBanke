import { ACTION } from "@shared/access/catalog";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { actionRoute, type RouteDefinition } from "../../http/route";
import * as controller from "./userAccess.controller";

export const userAccessRoutes: readonly RouteDefinition[] = [
  actionRoute("get", API_ROUTES.USER_ACCESS.LIST, ACTION.USER_ACCESS_VIEW, controller.handleList),
  actionRoute("get", API_ROUTES.USERS.ACCESS, ACTION.USER_ACCESS_VIEW, controller.handleDetails),
  actionRoute("put", API_ROUTES.USERS.ACCESS, ACTION.USER_ACCESS_ASSIGN, controller.handleUpdate),
];
