import type { MyAccess, PackageOption } from "@shared/api/accessContract";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { apiGet } from "../../api/apiClient";

export const fetchMyAccess = () => apiGet<MyAccess>(API_ROUTES.MY_ACCESS);
export const fetchPackageOptions = () => apiGet<PackageOption[]>(API_ROUTES.PACKAGES.OPTIONS);
