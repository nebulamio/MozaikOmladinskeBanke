import type { BankDetails, BankListItem, BankYear, CreatedBank, SavedBankYear } from "@shared/api/bankContract";
import type { ListResponse } from "@shared/api/listContract";
import { API_ROUTES, withId } from "@shared/constants/apiRoutes.const";
import type { BankInput, BankListQuery, BankUpdate } from "@shared/validation/bank.schema";
import type { BankYearBudgetUpdate, BankYearCreate, BankYearDetailsUpdate } from "@shared/validation/bankYear.schema";
import { apiGet, apiPost, apiPostAction, apiPut, apiPutWithResult } from "../../api/apiClient";

const detailsUrl = (id: number) => withId(API_ROUTES.BANKS.DETAILS, id);
export const bankYearUrl = (route: string, { id, year }: BankYearRef) => withId(route, id).replace(":year", String(year));

export interface BankYearRef {
  id: number;
  year: number;
}

export const fetchBanks = (query: Partial<BankListQuery>) =>
  apiGet<ListResponse<BankListItem>>(API_ROUTES.BANKS.LIST, query);
export const fetchBank = (id: number) => apiGet<BankDetails>(detailsUrl(id));
export const createBank = (input: BankInput) => apiPost<CreatedBank>(API_ROUTES.BANKS.LIST, input);
export const updateBank = (id: number, input: BankUpdate) => apiPut(detailsUrl(id), input);

export const fetchBankYear = (ref: BankYearRef) => apiGet<BankYear>(bankYearUrl(API_ROUTES.BANKS.YEAR, ref));
export const addBankYear = (id: number, input: BankYearCreate) => apiPostAction(withId(API_ROUTES.BANKS.YEARS, id), input);
export const updateBankYearDetails = (ref: BankYearRef, input: BankYearDetailsUpdate) =>
  apiPutWithResult<SavedBankYear>(bankYearUrl(API_ROUTES.BANKS.YEAR_DETAILS, ref), input);
export const updateBankYearBudget = (ref: BankYearRef, input: BankYearBudgetUpdate) =>
  apiPutWithResult<SavedBankYear>(bankYearUrl(API_ROUTES.BANKS.YEAR_BUDGET, ref), input);
