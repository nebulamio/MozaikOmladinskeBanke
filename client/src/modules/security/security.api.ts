import type { ListResponse } from "@shared/api/listContract";
import type {
  ActivityListItem,
  ActivityStats,
  AllowedCountryListItem,
  BlockedEmailDomainCreated,
  BlockedEmailDomainListItem,
  ClientLocation,
  IpAccessStats,
  IpBlockListItem,
  IpExceptionListItem,
  RejectedCountry,
  RestrictionStats,
  SecurityEventListItem,
  SecurityEventStats,
  SuspiciousAddress,
} from "@shared/api/securityContract";
import { API_ROUTES, withId } from "@shared/constants/apiRoutes.const";
import type {
  ActivityListQuery,
  ActivityStatsQuery,
  AddedListQuery,
  AllowedCountryInput,
  BlockedEmailDomainInput,
  CreateIpBlockInput,
  IpBlockListQuery,
  IpExceptionInput,
  RejectedCountryListQuery,
  SecurityEventListQuery,
  SuspiciousAddressListQuery,
  UpdateIpBlockInput,
} from "@shared/validation/security.schema";
import { apiDelete, apiGet, apiPost, apiPostAction, apiPut } from "../../api/apiClient";

const { SECURITY } = API_ROUTES;

export const fetchActivity = (query: Partial<ActivityListQuery>) =>
  apiGet<ListResponse<ActivityListItem>>(SECURITY.ACTIVITY, query);
export const fetchActivityStats = (query: Partial<ActivityStatsQuery>) =>
  apiGet<ActivityStats>(SECURITY.ACTIVITY_STATS, query);

export const fetchSecurityEvents = (query: Partial<SecurityEventListQuery>) =>
  apiGet<ListResponse<SecurityEventListItem>>(SECURITY.EVENTS, query);
export const fetchSecurityEventStats = () => apiGet<SecurityEventStats>(SECURITY.EVENT_STATS);
export const reviewSecurityEvent = (id: number) => apiPostAction(withId(SECURITY.EVENT_REVIEW, id));

export const fetchOwnLocation = () => apiGet<ClientLocation>(SECURITY.OWN_LOCATION);
export const fetchIpAccessStats = () => apiGet<IpAccessStats>(SECURITY.IP_ACCESS_STATS);
export const fetchIpBlocks = (query: Partial<IpBlockListQuery>) =>
  apiGet<ListResponse<IpBlockListItem>>(SECURITY.IP_BLOCKS, query);
export const createIpBlock = (input: CreateIpBlockInput) => apiPostAction(SECURITY.IP_BLOCKS, input);
export const updateIpBlock = (id: number, input: UpdateIpBlockInput) => apiPut(withId(SECURITY.IP_BLOCK, id), input);
export const deleteIpBlock = (id: number) => apiDelete(withId(SECURITY.IP_BLOCK, id));
export const fetchSuspiciousAddresses = (query: Partial<SuspiciousAddressListQuery>) =>
  apiGet<ListResponse<SuspiciousAddress>>(SECURITY.SUSPICIOUS_ADDRESSES, query);
export const fetchIpExceptions = (query: Partial<AddedListQuery>) =>
  apiGet<ListResponse<IpExceptionListItem>>(SECURITY.IP_EXCEPTIONS, query);
export const createIpException = (input: IpExceptionInput) => apiPostAction(SECURITY.IP_EXCEPTIONS, input);
export const updateIpException = (id: number, input: IpExceptionInput) =>
  apiPut(withId(SECURITY.IP_EXCEPTION, id), input);
export const deleteIpException = (id: number) => apiDelete(withId(SECURITY.IP_EXCEPTION, id));

export const fetchRestrictionStats = () => apiGet<RestrictionStats>(SECURITY.RESTRICTION_STATS);
export const fetchAllowedCountries = (query: Partial<AddedListQuery>) =>
  apiGet<ListResponse<AllowedCountryListItem>>(SECURITY.ALLOWED_COUNTRIES, query);
export const fetchAllowedCountryCodes = () => apiGet<string[]>(SECURITY.ALLOWED_COUNTRY_CODES);
export const allowCountry = (input: AllowedCountryInput) => apiPostAction(SECURITY.ALLOWED_COUNTRIES, input);
export const deleteAllowedCountry = (id: number) => apiDelete(withId(SECURITY.ALLOWED_COUNTRY, id));
export const fetchRejectedCountries = (query: Partial<RejectedCountryListQuery>) =>
  apiGet<ListResponse<RejectedCountry>>(SECURITY.REJECTED_COUNTRIES, query);
export const fetchBlockedDomains = (query: Partial<AddedListQuery>) =>
  apiGet<ListResponse<BlockedEmailDomainListItem>>(SECURITY.EMAIL_DOMAINS, query);
export const blockEmailDomain = (input: BlockedEmailDomainInput) =>
  apiPost<BlockedEmailDomainCreated>(SECURITY.EMAIL_DOMAINS, input);
export const unblockEmailDomain = (id: number) => apiDelete(withId(SECURITY.EMAIL_DOMAIN, id));
