import { PAGE_SCREEN_ACTION } from "@shared/access/publicPageAccess";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { actionRoute, publicRoute, type RouteDefinition } from "../../http/route";
import * as controller from "./images.controller";

// Sliku smije dodati svako ko uređuje bar jednu stranicu.
export const imagesRoutes: readonly RouteDefinition[] = [
  actionRoute("post", API_ROUTES.IMAGES.UPLOAD, Object.values(PAGE_SCREEN_ACTION), controller.handleUpload),
  publicRoute("get", API_ROUTES.IMAGES.FILE, controller.handleFile),
];
