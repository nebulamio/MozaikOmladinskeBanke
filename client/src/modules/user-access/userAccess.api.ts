import type { UserAccessDetails, UserAccessListItem } from "@shared/api/accessContract";
import type { ListResponse } from "@shared/api/listContract";
import { API_ROUTES, withId } from "@shared/constants/apiRoutes.const";
import type { UserAccessInput, UserAccessListQuery } from "@shared/validation/access.schema";
import { apiGet, apiPut } from "../../api/apiClient";

const accessUrl = (userId: number) => withId(API_ROUTES.USERS.ACCESS, userId);

export const fetchUserAccessList = (query: Partial<UserAccessListQuery>) =>
  apiGet<ListResponse<UserAccessListItem>>(API_ROUTES.USER_ACCESS.LIST, query);
export const fetchUserAccess = (userId: number) => apiGet<UserAccessDetails>(accessUrl(userId));
export const updateUserAccess = (userId: number, input: UserAccessInput) => apiPut(accessUrl(userId), input);
