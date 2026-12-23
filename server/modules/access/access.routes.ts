import { ACTION } from "@shared/access/catalog";
import type { MyAccess, PackageOption } from "@shared/api/accessContract";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { actionRoute, authenticatedRoute, type RouteDefinition } from "../../http/route";
import { getMyAccess, listPackageOptions } from "./access.service";

export const accessRoutes: readonly RouteDefinition[] = [
  authenticatedRoute("get", API_ROUTES.MY_ACCESS, async (_req, res, { user }) => {
    const body: MyAccess = await getMyAccess(user);
    res.json(body);
  }),
  // Nazivi paketa trebaju svakom admin ekranu: filter korisnika, paketi, dodjela pristupa.
  actionRoute(
    "get",
    API_ROUTES.PACKAGES.OPTIONS,
    [ACTION.USERS_VIEW, ACTION.PACKAGES_VIEW, ACTION.USER_ACCESS_VIEW],
    async (_req, res) => {
      const body: PackageOption[] = await listPackageOptions();
      res.json(body);
    },
  ),
];
