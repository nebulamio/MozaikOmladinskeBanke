import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { publicRoute, type RouteDefinition } from "../../../http/route";
import * as controller from "./publicBanks.controller";

/** Ono što o bankama vidi posjetilac: bez emaila, telefona, protokola i budućih godina. */
export const publicBanksRoutes: readonly RouteDefinition[] = [
  publicRoute("get", API_ROUTES.PUBLIC_BANKS.LIST, controller.handlePublicList),
  publicRoute("get", API_ROUTES.PUBLIC_BANKS.DETAILS, controller.handlePublicDetails),
  publicRoute("get", API_ROUTES.PUBLIC_BANKS.YEAR, controller.handlePublicYear),
];
