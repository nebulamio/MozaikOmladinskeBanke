import type {
  CallBankOption,
  CallDetails,
  CallListItem,
  CallPageDraft,
  CreatedCall,
  PublicCall,
  PublicCallDetails,
  PublicCallStats,
} from "@shared/api/callContract";
import type { ListResponse } from "@shared/api/listContract";
import { API_ROUTES, withId, withSlug } from "@shared/constants/apiRoutes.const";
import type { CallInput, CallUpdate } from "@shared/validation/call.schema";
import type { CallBankOptionsQuery, CallListQuery, PublicCallListQuery } from "@shared/validation/callQuery.schema";
import type { CallPageUpdate } from "@shared/validation/callPage.schema";
import { apiDelete, apiGet, apiPost, apiPut } from "../../api/apiClient";

const { LIST, DETAILS, YEARS, BANK_OPTIONS, PAGE } = API_ROUTES.CALLS;

export const fetchCalls = (query: Partial<CallListQuery>) => apiGet<ListResponse<CallListItem>>(LIST, query);
export const fetchCall = (id: number) => apiGet<CallDetails>(withId(DETAILS, id));
export const createCall = (input: CallInput) => apiPost<CreatedCall>(LIST, input);
export const updateCall = (id: number, input: CallUpdate) => apiPut(withId(DETAILS, id), input);
export const deleteCall = (id: number) => apiDelete(withId(DETAILS, id));
export const fetchCallYears = () => apiGet<number[]>(YEARS);
export const fetchCallBankOptions = (query: CallBankOptionsQuery) => apiGet<CallBankOption[]>(BANK_OPTIONS, query);

export const fetchPublicCalls = (query: Partial<PublicCallListQuery>) =>
  apiGet<ListResponse<PublicCall>>(API_ROUTES.PUBLIC_CALLS.LIST, query);
export const fetchPublicCallStats = () => apiGet<PublicCallStats>(API_ROUTES.PUBLIC_CALLS.STATS);
export const fetchPublicCall = (slug: string) => apiGet<PublicCallDetails>(withSlug(API_ROUTES.PUBLIC_CALLS.DETAILS, slug));

export const fetchCallPageDraft = (id: number) => apiGet<CallPageDraft>(withId(PAGE, id));
export const saveCallPage = (id: number, input: CallPageUpdate) => apiPut(withId(PAGE, id), input);
