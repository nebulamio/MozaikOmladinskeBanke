import { ACTION } from "@shared/access/catalog";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { actionRoute, type RouteDefinition } from "../../http/route";
import * as controller from "./users.controller";

export const usersRoutes: readonly RouteDefinition[] = [
  actionRoute("get", API_ROUTES.USERS.LIST, ACTION.USERS_VIEW, controller.handleList),
  actionRoute("get", API_ROUTES.USERS.DETAILS, ACTION.USERS_VIEW, controller.handleDetails),
  actionRoute("get", API_ROUTES.USERS.ACCESS_HISTORY, ACTION.USERS_VIEW, controller.handleAccessHistory),
  actionRoute("post", API_ROUTES.USERS.LIST, ACTION.USERS_CREATE, controller.handleCreate),
  actionRoute("put", API_ROUTES.USERS.DETAILS, ACTION.USERS_EDIT, controller.handleUpdate),
  actionRoute("delete", API_ROUTES.USERS.DETAILS, ACTION.USERS_DELETE, controller.handleDelete),
  actionRoute("post", API_ROUTES.USERS.PASSWORD_RESET, ACTION.USERS_RESET_PASSWORD, controller.handlePasswordReset),
  actionRoute("post", API_ROUTES.USERS.SUSPEND, ACTION.USERS_SUSPEND, controller.handleSuspend),
  actionRoute("post", API_ROUTES.USERS.ACTIVATE, ACTION.USERS_SUSPEND, controller.handleActivate),
];
