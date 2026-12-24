import { ACTION } from "@shared/access/catalog";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { actionRoute, authenticatedRoute, type RouteDefinition } from "../../http/route";
import * as controller from "./access.controller";

export const accessRoutes: readonly RouteDefinition[] = [
  authenticatedRoute("get", API_ROUTES.MY_ACCESS, controller.handleMyAccess),
  // Nazivi paketa trebaju svakom admin ekranu: filter korisnika, paketi, dodjela pristupa.
  actionRoute(
    "get",
    API_ROUTES.PACKAGES.OPTIONS,
    [ACTION.USERS_VIEW, ACTION.PACKAGES_VIEW, ACTION.USER_ACCESS_VIEW],
    controller.handlePackageOptions,
  ),
];
