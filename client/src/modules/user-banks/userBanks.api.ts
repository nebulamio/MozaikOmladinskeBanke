import type { ListResponse } from "@shared/api/listContract";
import type { UserBanks } from "@shared/api/userBanksContract";
import { API_ROUTES, withId } from "@shared/constants/apiRoutes.const";
import type { UserBanksInput, UserBanksListQuery } from "@shared/validation/userBanks.schema";
import { apiGet, apiPut } from "../../api/apiClient";

const banksUrl = (userId: number) => withId(API_ROUTES.USERS.BANKS, userId);

export const fetchUserBanksList = (query: Partial<UserBanksListQuery>) =>
  apiGet<ListResponse<UserBanks>>(API_ROUTES.USER_BANKS.LIST, query);
export const fetchUserBanks = (userId: number, year: number) => apiGet<UserBanks>(banksUrl(userId), { year });
export const updateUserBanks = (userId: number, input: UserBanksInput) => apiPut(banksUrl(userId), input);
