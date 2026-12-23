import { ACTION } from "@shared/access/catalog";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { actionRoute, type RouteDefinition } from "../../http/route";
import * as controller from "./notificationTemplates.controller";

const { LIST, DETAILS, PREVIEW } = API_ROUTES.NOTIFICATION_TEMPLATES;

export const notificationTemplatesRoutes: readonly RouteDefinition[] = [
  actionRoute("get", LIST, ACTION.NOTIFICATION_TEMPLATES_VIEW, controller.handleList),
  actionRoute("get", DETAILS, ACTION.NOTIFICATION_TEMPLATES_VIEW, controller.handleDetails),
  actionRoute("post", PREVIEW, ACTION.NOTIFICATION_TEMPLATES_VIEW, controller.handlePreview),
  actionRoute("put", DETAILS, ACTION.NOTIFICATION_TEMPLATES_EDIT, controller.handleSave),
];
