import type { UserDetails, UserListItem } from "@shared/api/accessContract";
import type { ListResponse } from "@shared/api/listContract";
import { API_ROUTES, withId } from "@shared/constants/apiRoutes.const";
import type { UserListQuery } from "@shared/validation/access.schema";
import { apiGet, apiPostAction } from "../../api/apiClient";

export const fetchUsers = (query: Partial<UserListQuery>) =>
  apiGet<ListResponse<UserListItem>>(API_ROUTES.USERS.LIST, query);
export const fetchUserDetails = (id: number) => apiGet<UserDetails>(withId(API_ROUTES.USERS.DETAILS, id));
export const suspendUser = (id: number) => apiPostAction(withId(API_ROUTES.USERS.SUSPEND, id));
export const activateUser = (id: number) => apiPostAction(withId(API_ROUTES.USERS.ACTIVATE, id));
