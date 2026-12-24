import type { RestrictionStats } from "@shared/api/securityContract";
import { SECURITY_EVENT_TYPE, SECURITY_STATS_DAYS } from "@shared/constants/securityEvent.const";
import { db } from "../../db/client";
import { daysInterval } from "../../db/interval";
import { countAllowedCountries } from "./countries.repository";
import { countBlockedDomains } from "./emailDomains.repository";
import { countRecentEvents } from "./securityEvents.repository";

/** Brojevi iznad ekrana „Zemlje i domeni“. */
export async function getRestrictionStats(): Promise<RestrictionStats> {
  const [allowedCountries, rejectedVisits, blockedDomains, rejectedRegistrations] = await Promise.all([
    countAllowedCountries(db),
    countRecentEvents(db, [SECURITY_EVENT_TYPE.COUNTRY_REJECTED], daysInterval(SECURITY_STATS_DAYS)),
    countBlockedDomains(db),
    countRecentEvents(db, [SECURITY_EVENT_TYPE.REGISTRATION_BLOCKED], daysInterval(SECURITY_STATS_DAYS)),
  ]);
  return { allowedCountries, rejectedVisits, blockedDomains, rejectedRegistrations };
}
