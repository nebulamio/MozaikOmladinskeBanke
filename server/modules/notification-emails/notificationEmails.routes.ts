import { ACTION } from "@shared/access/catalog";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { actionRoute, type RouteDefinition } from "../../http/route";
import * as controller from "./notificationEmails.controller";

const { LIST, DETAILS } = API_ROUTES.NOTIFICATION_EMAILS;

export const notificationEmailsRoutes: readonly RouteDefinition[] = [
  actionRoute("get", LIST, ACTION.NOTIFICATION_LOG_VIEW, controller.handleList),
  actionRoute("get", DETAILS, ACTION.NOTIFICATION_LOG_VIEW, controller.handleDetails),
];
