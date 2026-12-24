import type { AccessHistoryItem, CreatedUser, UserDetails, UserListItem } from "@shared/api/accessContract";
import type { ListResponse } from "@shared/api/listContract";
import { API_ROUTES, withId } from "@shared/constants/apiRoutes.const";
import type { AccessHistoryQuery, CreateUserInput, UpdateUserInput, UserListQuery } from "@shared/validation/user.schema";
import { apiDelete, apiGet, apiPost, apiPostAction, apiPut } from "../../api/apiClient";

export const fetchUsers = (query: Partial<UserListQuery>) =>
  apiGet<ListResponse<UserListItem>>(API_ROUTES.USERS.LIST, query);
export const fetchUserDetails = (id: number) => apiGet<UserDetails>(withId(API_ROUTES.USERS.DETAILS, id));
export const fetchAccessHistory = (id: number, query: Partial<AccessHistoryQuery>) =>
  apiGet<ListResponse<AccessHistoryItem>>(withId(API_ROUTES.USERS.ACCESS_HISTORY, id), query);
export const createUser = (input: CreateUserInput) => apiPost<CreatedUser>(API_ROUTES.USERS.LIST, input);
export const updateUser = (id: number, input: UpdateUserInput) => apiPut(withId(API_ROUTES.USERS.DETAILS, id), input);
export const deleteUser = (id: number) => apiDelete(withId(API_ROUTES.USERS.DETAILS, id));
export const suspendUser = (id: number) => apiPostAction(withId(API_ROUTES.USERS.SUSPEND, id));
export const activateUser = (id: number) => apiPostAction(withId(API_ROUTES.USERS.ACTIVATE, id));
export const sendPasswordReset = (id: number) => apiPostAction(withId(API_ROUTES.USERS.PASSWORD_RESET, id));
