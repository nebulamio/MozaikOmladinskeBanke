import type { ListResponse } from "@shared/api/listContract";
import type { SecurityEventListItem, SecurityEventStats } from "@shared/api/securityContract";
import { eventTypesOf, SECURITY_EVENT_VIEW, SECURITY_STATS_DAYS } from "@shared/constants/securityEvent.const";
import type { SecurityEventListQuery } from "@shared/validation/security.schema";
import { db } from "../../db/client";
import { daysInterval } from "../../db/interval";
import { countryOfIp } from "./ipCountry";
import type { SecurityActor } from "./securityActor";
import { eventNotFound, eventNotReviewable } from "./securityErrors";
import {
  countNewAlerts,
  countRecentEvents,
  findEventsPage,
  findEventType,
  markEventReviewed,
} from "./securityEvents.repository";

export async function listSecurityEvents(query: SecurityEventListQuery): Promise<ListResponse<SecurityEventListItem>> {
  const { rows, total } = await findEventsPage(db, query);
  const items = rows.map(({ metadata, countryCode, domain, createdAt, reviewedAt, reviewedBy, ...event }) => ({
    ...event,
    // Podaci događaja se brišu zajedno s računom osobe.
    metadata: { ...metadata, countryCode: countryCode ?? undefined, domain: domain ?? undefined },
    countryCode: countryOfIp(event.ip),
    createdAt: createdAt.toISOString(),
    reviewed: reviewedAt && reviewedBy ? { at: reviewedAt.toISOString(), by: reviewedBy } : null,
  }));
  return { items, total, page: query.page, pageSize: query.pageSize };
}

export async function getSecurityEventStats(): Promise<SecurityEventStats> {
  const [newAlerts, attempts, changes] = await Promise.all([
    countNewAlerts(db),
    countRecentEvents(db, eventTypesOf(SECURITY_EVENT_VIEW.ATTEMPTS), daysInterval(SECURITY_STATS_DAYS)),
    countRecentEvents(db, eventTypesOf(SECURITY_EVENT_VIEW.CHANGES), daysInterval(SECURITY_STATS_DAYS)),
  ]);
  return { newAlerts, attempts, changes };
}

export async function reviewSecurityEvent({ userId }: SecurityActor, eventId: number): Promise<void> {
  const type = await findEventType(db, eventId);
  if (type === undefined) throw eventNotFound();
  if (!eventTypesOf(SECURITY_EVENT_VIEW.ALERTS).includes(type)) throw eventNotReviewable();
  await markEventReviewed(db, eventId, userId);
}
