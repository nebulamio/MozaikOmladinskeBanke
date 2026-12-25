import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { authenticatedRoute, type RouteDefinition } from "../../http/route";
import * as controller from "./account.controller";

/** Vlastiti račun: dovoljna je prijava, jer svaka ruta radi samo nad osobom iz sesije. */
export const accountRoutes: readonly RouteDefinition[] = [
  authenticatedRoute("get", API_ROUTES.ACCOUNT.PROFILE, controller.handleGetProfile),
  authenticatedRoute("put", API_ROUTES.ACCOUNT.PROFILE, controller.handleUpdateProfile),
  authenticatedRoute("get", API_ROUTES.ACCOUNT.NOTIFICATION_PREFERENCES, controller.handleGetNotificationPreferences),
  authenticatedRoute("put", API_ROUTES.ACCOUNT.NOTIFICATION_PREFERENCES, controller.handleUpdateNotificationPreferences),
  authenticatedRoute("post", API_ROUTES.ACCOUNT.CHANGE_PASSWORD, controller.handleChangePassword),
  authenticatedRoute("post", API_ROUTES.ACCOUNT.DEACTIVATE, controller.handleDeactivate),
];
