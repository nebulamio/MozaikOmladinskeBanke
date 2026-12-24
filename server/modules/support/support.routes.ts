import { ACTION } from "@shared/access/catalog";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { actionRoute, publicRoute, type RouteDefinition } from "../../http/route";
import * as controller from "./support.controller";
import * as tickets from "./tickets.controller";

const { SUPPORT } = API_ROUTES;

export const supportRoutes: readonly RouteDefinition[] = [
  // Javna: pomoć traži i osoba koja se ne može prijaviti.
  publicRoute("post", SUPPORT.TICKETS, controller.handleSubmitTicket),

  // Ekran Podrška.
  actionRoute("get", SUPPORT.TICKETS, ACTION.SUPPORT_VIEW, tickets.handleList),
  actionRoute("get", SUPPORT.STATS, ACTION.SUPPORT_VIEW, tickets.handleStats),
  actionRoute("get", SUPPORT.ASSIGNEES, ACTION.SUPPORT_VIEW, tickets.handleAssignees),
  actionRoute("get", SUPPORT.DETAILS, ACTION.SUPPORT_VIEW, tickets.handleDetails),
  actionRoute("get", SUPPORT.ATTACHMENT, ACTION.SUPPORT_VIEW, tickets.handleAttachment),
  actionRoute("put", SUPPORT.STATUS, ACTION.SUPPORT_CHANGE_STATUS, tickets.handleStatus),
  actionRoute("put", SUPPORT.PRIORITY, ACTION.SUPPORT_CHANGE_PRIORITY, tickets.handlePriority),
  actionRoute("put", SUPPORT.ASSIGNEE, ACTION.SUPPORT_ASSIGN, tickets.handleAssign),
  actionRoute("post", SUPPORT.TAKE, ACTION.SUPPORT_TAKE, tickets.handleTake),
  actionRoute("put", SUPPORT.NOTES, ACTION.SUPPORT_EDIT_NOTES, tickets.handleNotes),
];
