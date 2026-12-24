import { ACTION } from "@shared/access/catalog";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { actionRoute, type RouteDefinition } from "../../http/route";
import * as controller from "./userBanks.controller";

export const userBanksRoutes: readonly RouteDefinition[] = [
  actionRoute("get", API_ROUTES.USER_BANKS.LIST, ACTION.USER_BANKS_VIEW, controller.handleList),
  actionRoute("get", API_ROUTES.USERS.BANKS, ACTION.USER_BANKS_VIEW, controller.handleDetails),
  actionRoute("put", API_ROUTES.USERS.BANKS, ACTION.USER_BANKS_ASSIGN, controller.handleUpdate),
];
