import { ACTION } from "@shared/access/catalog";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { actionRoute, publicRoute, type RouteDefinition } from "../../http/route";
import * as controller from "./calls.controller";

const { LIST, DETAILS, YEARS, BANK_OPTIONS, PAGE } = API_ROUTES.CALLS;
const PUBLIC = API_ROUTES.PUBLIC_CALLS;

/** Pozivi nemaju opseg banke: ko ima akciju, ima je za svaki poziv. Javne rute daju samo ono što je na javnoj stranici. */
export const callsRoutes: readonly RouteDefinition[] = [
  actionRoute("get", LIST, ACTION.CALLS_VIEW, controller.handleList),
  actionRoute("post", LIST, ACTION.CALLS_EDIT, controller.handleCreate),
  actionRoute("get", DETAILS, ACTION.CALLS_VIEW, controller.handleDetails),
  actionRoute("put", DETAILS, ACTION.CALLS_EDIT, controller.handleUpdate),
  actionRoute("delete", DETAILS, ACTION.CALLS_DELETE, controller.handleDelete),
  // Godine su i filter liste.
  actionRoute("get", YEARS, ACTION.CALLS_VIEW, controller.handleYears),
  actionRoute("get", BANK_OPTIONS, ACTION.CALLS_EDIT, controller.handleBankOptions),
  // Sadržaj stranice poziva uređuje ko uređuje i ostale javne stranice, kao u starom sistemu.
  actionRoute("get", PAGE, ACTION.PUBLIC_PAGES_EDIT, controller.handlePageDraft),
  actionRoute("put", PAGE, ACTION.PUBLIC_PAGES_EDIT, controller.handlePageSave),
  publicRoute("get", PUBLIC.LIST, controller.handlePublicList),
  publicRoute("get", PUBLIC.STATS, controller.handlePublicStats),
  publicRoute("get", PUBLIC.DETAILS, controller.handlePublicDetails),
];
