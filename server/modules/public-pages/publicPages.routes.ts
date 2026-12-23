import { SCREEN } from "@shared/access/catalog";
import { PAGE_SCREEN_ACTION, pageEditAction, type PageScreenKey } from "@shared/access/publicPageAccess";
import { API_ROUTES, withPageKey } from "@shared/constants/apiRoutes.const";
import { PUBLIC_PAGE } from "@shared/constants/publicPage.const";
import { actionRoute, publicRoute, type RouteDefinition } from "../../http/route";
import * as controller from "./publicPages.controller";

const { LIST, LEGAL_LIST, CONTENT, DRAFT } = API_ROUTES.PUBLIC_PAGES;

const listRoute = (path: string, screen: PageScreenKey) =>
  actionRoute("get", path, PAGE_SCREEN_ACTION[screen], controller.listHandler(screen));

/** Svaka stranica ima svoje rute, jer različite stranice traže različite akcije. */
const pageRoutes = Object.values(PUBLIC_PAGE).flatMap((key) => {
  const editAction = pageEditAction(key);
  return [
    publicRoute("get", withPageKey(CONTENT, key), controller.contentHandler(key)),
    actionRoute("get", withPageKey(DRAFT, key), editAction, controller.draftHandler(key)),
    actionRoute("put", withPageKey(CONTENT, key), editAction, controller.saveHandler(key)),
  ];
});

export const publicPagesRoutes: readonly RouteDefinition[] = [
  listRoute(LIST, SCREEN.PUBLIC_PAGES),
  listRoute(LEGAL_LIST, SCREEN.LEGAL_PAGES),
  ...pageRoutes,
];
