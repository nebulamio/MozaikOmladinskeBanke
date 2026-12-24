import { ACTION } from "@shared/access/catalog";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { actionRoute, type RouteDefinition } from "../../http/route";
import * as controller from "./packages.controller";

export const packagesRoutes: readonly RouteDefinition[] = [
  actionRoute("get", API_ROUTES.PACKAGES.LIST, ACTION.PACKAGES_VIEW, controller.handleList),
  actionRoute("post", API_ROUTES.PACKAGES.LIST, ACTION.PACKAGES_EDIT, controller.handleCreate),
  actionRoute("get", API_ROUTES.PACKAGES.DETAILS, ACTION.PACKAGES_VIEW, controller.handleDetails),
  actionRoute("put", API_ROUTES.PACKAGES.DETAILS, ACTION.PACKAGES_EDIT, controller.handleUpdate),
  actionRoute("delete", API_ROUTES.PACKAGES.DETAILS, ACTION.PACKAGES_EDIT, controller.handleDelete),
];
