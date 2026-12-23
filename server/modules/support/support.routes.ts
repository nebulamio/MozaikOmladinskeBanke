import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { publicRoute, type RouteDefinition } from "../../http/route";
import * as controller from "./support.controller";

export const supportRoutes: readonly RouteDefinition[] = [
  // Javna: pomoć traži i osoba koja se ne može prijaviti.
  publicRoute("post", API_ROUTES.SUPPORT.TICKETS, controller.handleSubmitTicket),
];
