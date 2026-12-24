import type { ListResponse } from "@shared/api/listContract";
import type { ClientLocation, IpAccessStats, SuspiciousAddress } from "@shared/api/securityContract";
import { AUTO_BLOCK_STATS_HOURS } from "@shared/constants/ipAccess.const";
import { SECURITY_EVENT_TYPE, SECURITY_STATS_DAYS } from "@shared/constants/securityEvent.const";
import type { SuspiciousAddressListQuery } from "@shared/validation/security.schema";
import { db } from "../../db/client";
import { daysInterval, hoursInterval } from "../../db/interval";
import { countActiveBlocks } from "./ipBlocks.repository";
import { countryOfIp, countryOfRange } from "./ipCountry";
import { countExceptions } from "./ipExceptions.repository";
import { countRecentEvents } from "./securityEvents.repository";
import { findSuspiciousAddressesPage } from "./suspiciousAddresses.repository";

export const locationOf = (ip: string | null): ClientLocation => ({ ip, countryCode: countryOfIp(ip) });

export async function listSuspiciousAddresses(query: SuspiciousAddressListQuery): Promise<ListResponse<SuspiciousAddress>> {
  const { rows, total } = await findSuspiciousAddressesPage(db, query);
  const items = rows.map(({ range, failedLogins, blockedRegistrations, lastAt, status }) => ({
    range,
    countryCode: countryOfRange(range),
    failedLogins,
    blockedRegistrations,
    lastAt: lastAt.toISOString(),
    status,
  }));
  return { items, total, page: query.page, pageSize: query.pageSize };
}

export async function getIpAccessStats(): Promise<IpAccessStats> {
  const [activeBlocks, autoBlocks, failedLogins, exceptions] = await Promise.all([
    countActiveBlocks(db),
    countRecentEvents(db, [SECURITY_EVENT_TYPE.ADDRESS_AUTO_BLOCKED], hoursInterval(AUTO_BLOCK_STATS_HOURS)),
    countRecentEvents(db, [SECURITY_EVENT_TYPE.LOGIN_FAILED], daysInterval(SECURITY_STATS_DAYS)),
    countExceptions(db),
  ]);
  return { activeBlocks, autoBlocks, failedLogins, exceptions };
}
