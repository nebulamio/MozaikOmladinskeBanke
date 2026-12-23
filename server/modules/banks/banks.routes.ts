import { ACTION } from "@shared/access/catalog";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { actionRoute, type RouteDefinition } from "../../http/route";
import * as yearsController from "./bankYears.controller";
import * as controller from "./banks.controller";

/** Registar svih banaka: ko ima akciju, ima je za svaku banku. */
export const banksRoutes: readonly RouteDefinition[] = [
  actionRoute("get", API_ROUTES.BANKS.LIST, ACTION.BANKS_VIEW, controller.handleList),
  actionRoute("post", API_ROUTES.BANKS.LIST, ACTION.BANKS_CREATE, controller.handleCreate),
  actionRoute("get", API_ROUTES.BANKS.DETAILS, ACTION.BANKS_VIEW, controller.handleDetails),
  actionRoute("put", API_ROUTES.BANKS.DETAILS, ACTION.BANKS_EDIT, controller.handleUpdate),
  actionRoute("post", API_ROUTES.BANKS.YEARS, ACTION.BANKS_ADD_YEAR, yearsController.handleAddYear),
  actionRoute("get", API_ROUTES.BANKS.YEAR, ACTION.BANKS_VIEW, yearsController.handleYear),
  actionRoute("put", API_ROUTES.BANKS.YEAR_DETAILS, ACTION.BANKS_EDIT_YEAR, yearsController.handleUpdateDetails),
  actionRoute("put", API_ROUTES.BANKS.YEAR_BUDGET, ACTION.BANKS_EDIT_YEAR, yearsController.handleUpdateBudget),
];
