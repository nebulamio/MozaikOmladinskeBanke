import { ACTION } from "@shared/access/catalog";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import {
  activityListQuerySchema,
  activityStatsQuerySchema,
  addedListQuerySchema,
  allowedCountrySchema,
  blockedEmailDomainSchema,
  createIpBlockSchema,
  ipBlockListQuerySchema,
  ipExceptionSchema,
  rejectedCountryListQuerySchema,
  securityEventListQuerySchema,
  suspiciousAddressListQuerySchema,
  updateIpBlockSchema,
} from "@shared/validation/security.schema";
import { getRequestContext } from "../../http/requestContext";
import { actionRoute, type RouteDefinition } from "../../http/route";
import { getActivityStats, listActivity } from "./activity.service";
import { allowCountry, listAllowedCountries, listAllowedCountryCodes, listRejectedCountries, removeCountry } from "./countries.service";
import { blockDomain, listBlockedDomains, unblockDomain } from "./emailDomains.service";
import { getIpAccessStats, listSuspiciousAddresses, locationOf } from "./ipAccess.service";
import { changeBlock, createBlock, listBlocks, removeBlock } from "./ipBlocks.service";
import { changeException, createException, listExceptions, removeException } from "./ipExceptions.service";
import { getRestrictionStats } from "./restrictionStats.service";
import { getSecurityEventStats, listSecurityEvents, reviewSecurityEvent } from "./securityEvents.service";
import { handleAction, handleCreate, handleRead, handleGet, handleUpdate } from "./securityHandlers";

const { SECURITY } = API_ROUTES;
const {
  SECURITY_LOGS_VIEW,
  SECURITY_EVENTS_VIEW,
  SECURITY_EVENTS_REVIEW,
  SECURITY_RESTRICTIONS_VIEW,
  SECURITY_RESTRICTIONS_EDIT,
  SECURITY_IP_ACCESS_VIEW,
  SECURITY_IP_ACCESS_EDIT,
} = ACTION;

export const securityRoutes: readonly RouteDefinition[] = [
  // Logovi.
  actionRoute("get", SECURITY.ACTIVITY, SECURITY_LOGS_VIEW, handleRead(activityListQuerySchema, listActivity)),
  actionRoute("get", SECURITY.ACTIVITY_STATS, SECURITY_LOGS_VIEW, handleRead(activityStatsQuerySchema, getActivityStats)),

  // Događaji.
  actionRoute("get", SECURITY.EVENTS, SECURITY_EVENTS_VIEW, handleRead(securityEventListQuerySchema, listSecurityEvents)),
  actionRoute("get", SECURITY.EVENT_STATS, SECURITY_EVENTS_VIEW, handleGet(getSecurityEventStats)),
  actionRoute("post", SECURITY.EVENT_REVIEW, SECURITY_EVENTS_REVIEW, handleAction(reviewSecurityEvent)),

  // Pristup.
  actionRoute("get", SECURITY.OWN_LOCATION, [SECURITY_IP_ACCESS_VIEW, SECURITY_RESTRICTIONS_VIEW], async (req, res) => {
    res.json(locationOf(getRequestContext(req).ip));
  }),
  actionRoute("get", SECURITY.IP_ACCESS_STATS, SECURITY_IP_ACCESS_VIEW, handleGet(getIpAccessStats)),
  actionRoute("get", SECURITY.IP_BLOCKS, SECURITY_IP_ACCESS_VIEW, handleRead(ipBlockListQuerySchema, listBlocks)),
  actionRoute("post", SECURITY.IP_BLOCKS, SECURITY_IP_ACCESS_EDIT, handleCreate(createIpBlockSchema, createBlock)),
  actionRoute("put", SECURITY.IP_BLOCK, SECURITY_IP_ACCESS_EDIT, handleUpdate(updateIpBlockSchema, changeBlock)),
  actionRoute("delete", SECURITY.IP_BLOCK, SECURITY_IP_ACCESS_EDIT, handleAction(removeBlock)),
  actionRoute(
    "get",
    SECURITY.SUSPICIOUS_ADDRESSES,
    SECURITY_IP_ACCESS_VIEW,
    handleRead(suspiciousAddressListQuerySchema, listSuspiciousAddresses),
  ),
  actionRoute("get", SECURITY.IP_EXCEPTIONS, SECURITY_IP_ACCESS_VIEW, handleRead(addedListQuerySchema, listExceptions)),
  actionRoute("post", SECURITY.IP_EXCEPTIONS, SECURITY_IP_ACCESS_EDIT, handleCreate(ipExceptionSchema, createException)),
  actionRoute("put", SECURITY.IP_EXCEPTION, SECURITY_IP_ACCESS_EDIT, handleUpdate(ipExceptionSchema, changeException)),
  actionRoute("delete", SECURITY.IP_EXCEPTION, SECURITY_IP_ACCESS_EDIT, handleAction(removeException)),

  // Zemlje i domeni.
  actionRoute("get", SECURITY.ALLOWED_COUNTRY_CODES, SECURITY_RESTRICTIONS_VIEW, handleGet(listAllowedCountryCodes)),
  actionRoute("get", SECURITY.RESTRICTION_STATS, SECURITY_RESTRICTIONS_VIEW, handleGet(getRestrictionStats)),
  actionRoute(
    "get",
    SECURITY.ALLOWED_COUNTRIES,
    SECURITY_RESTRICTIONS_VIEW,
    handleRead(addedListQuerySchema, listAllowedCountries),
  ),
  actionRoute(
    "post",
    SECURITY.ALLOWED_COUNTRIES,
    SECURITY_RESTRICTIONS_EDIT,
    handleCreate(allowedCountrySchema, allowCountry),
  ),
  actionRoute("delete", SECURITY.ALLOWED_COUNTRY, SECURITY_RESTRICTIONS_EDIT, handleAction(removeCountry)),
  actionRoute(
    "get",
    SECURITY.REJECTED_COUNTRIES,
    SECURITY_RESTRICTIONS_VIEW,
    handleRead(rejectedCountryListQuerySchema, listRejectedCountries),
  ),
  actionRoute(
    "get",
    SECURITY.EMAIL_DOMAINS,
    SECURITY_RESTRICTIONS_VIEW,
    handleRead(addedListQuerySchema, listBlockedDomains),
  ),
  actionRoute(
    "post",
    SECURITY.EMAIL_DOMAINS,
    SECURITY_RESTRICTIONS_EDIT,
    handleCreate(blockedEmailDomainSchema, blockDomain),
  ),
  actionRoute("delete", SECURITY.EMAIL_DOMAIN, SECURITY_RESTRICTIONS_EDIT, handleAction(unblockDomain)),
];
