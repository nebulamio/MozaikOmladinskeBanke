import { ACTION } from "@shared/access/catalog";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { actionRoute, type RouteDefinition } from "../../../http/route";
import * as controller from "./bankTeam.controller";

/** Kartica Tim na ekranu Banke i ekran Ljudi pišu iste dodjele, uz istu akciju. */
export const bankTeamRoutes: readonly RouteDefinition[] = [
  actionRoute("get", API_ROUTES.BANKS.YEAR_TEAM, ACTION.BANKS_VIEW, controller.handleTeam),
  actionRoute("post", API_ROUTES.BANKS.YEAR_TEAM, ACTION.BANK_PEOPLE_ASSIGN, controller.handleAddMember),
  actionRoute("delete", API_ROUTES.BANKS.YEAR_TEAM_MEMBER, ACTION.BANK_PEOPLE_ASSIGN, controller.handleRemoveMember),
  actionRoute("get", API_ROUTES.BANK_PEOPLE.LIST, ACTION.BANK_PEOPLE_VIEW, controller.handlePeople),
  actionRoute("get", API_ROUTES.BANK_PEOPLE.CANDIDATES, ACTION.BANK_PEOPLE_ASSIGN, controller.handleCandidates),
  actionRoute("post", API_ROUTES.BANK_PEOPLE.BULK_ADD, ACTION.BANK_PEOPLE_ASSIGN, controller.handleBulkAdd),
  actionRoute("post", API_ROUTES.BANK_PEOPLE.BULK_REMOVE, ACTION.BANK_PEOPLE_ASSIGN, controller.handleBulkRemove),
  actionRoute("get", API_ROUTES.BANK_PEOPLE.DETAILS, ACTION.BANK_PEOPLE_VIEW, controller.handlePerson),
  actionRoute(
    "get",
    API_ROUTES.BANKS.OPTIONS,
    [ACTION.BANK_PEOPLE_VIEW, ACTION.USER_BANKS_VIEW],
    controller.handleBankOptions,
  ),
];
