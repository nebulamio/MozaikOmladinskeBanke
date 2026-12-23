import { ACTION } from "@shared/access/catalog";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { actionRoute, publicRoute, type RouteDefinition } from "../../http/route";
import * as controller from "./images.controller";

export const imagesRoutes: readonly RouteDefinition[] = [
  actionRoute("post", API_ROUTES.IMAGES.UPLOAD, ACTION.PUBLIC_PAGES_EDIT, controller.handleUpload),
  publicRoute("get", API_ROUTES.IMAGES.FILE, controller.handleFile),
];
