import type { CreatedPackage, PackageDetails, PackageListItem } from "@shared/api/accessContract";
import type { ListResponse } from "@shared/api/listContract";
import { API_ROUTES, withId } from "@shared/constants/apiRoutes.const";
import type { PackageInput, PackageListQuery } from "@shared/validation/access.schema";
import { apiDelete, apiGet, apiPost, apiPut } from "../../api/apiClient";

const detailsUrl = (id: number) => withId(API_ROUTES.PACKAGES.DETAILS, id);

export const fetchPackages = (query: Partial<PackageListQuery>) =>
  apiGet<ListResponse<PackageListItem>>(API_ROUTES.PACKAGES.LIST, query);
export const fetchPackage = (id: number) => apiGet<PackageDetails>(detailsUrl(id));
export const createPackage = (input: PackageInput) => apiPost<CreatedPackage>(API_ROUTES.PACKAGES.LIST, input);
export const updatePackage = (id: number, input: PackageInput) => apiPut(detailsUrl(id), input);
export const deletePackage = (id: number) => apiDelete(detailsUrl(id));
