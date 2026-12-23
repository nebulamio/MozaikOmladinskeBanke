import type { BankDetails, BankListItem, CreatedBank } from "@shared/api/bankContract";
import type { ListResponse } from "@shared/api/listContract";
import { API_ROUTES, withId } from "@shared/constants/apiRoutes.const";
import type { BankInput, BankListQuery, BankUpdate } from "@shared/validation/bank.schema";
import { apiGet, apiPost, apiPut } from "../../api/apiClient";

const detailsUrl = (id: number) => withId(API_ROUTES.BANKS.DETAILS, id);

export const fetchBanks = (query: Partial<BankListQuery>) =>
  apiGet<ListResponse<BankListItem>>(API_ROUTES.BANKS.LIST, query);
export const fetchBank = (id: number) => apiGet<BankDetails>(detailsUrl(id));
export const createBank = (input: BankInput) => apiPost<CreatedBank>(API_ROUTES.BANKS.LIST, input);
export const updateBank = (id: number, input: BankUpdate) => apiPut(detailsUrl(id), input);
