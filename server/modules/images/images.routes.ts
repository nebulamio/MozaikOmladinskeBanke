import { ACTION } from "@shared/access/catalog";
import { PAGE_SCREEN_ACTION } from "@shared/access/publicPageAccess";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { actionRoute, publicRoute, type RouteDefinition } from "../../http/route";
import * as controller from "./images.controller";

/** Sliku smije dodati svako ko uređuje bar jednu stranicu, poziv, članak ili godinu banke. */
const UPLOAD_ACTIONS = [
  ...Object.values(PAGE_SCREEN_ACTION),
  ACTION.CALLS_EDIT,
  ACTION.ARTICLES_EDIT,
  ACTION.BANKS_ADD_YEAR,
  ACTION.BANKS_EDIT_YEAR,
];

export const imagesRoutes: readonly RouteDefinition[] = [
  actionRoute("post", API_ROUTES.IMAGES.UPLOAD, UPLOAD_ACTIONS, controller.handleUpload),
  publicRoute("get", API_ROUTES.IMAGES.FILE, controller.handleFile),
];
