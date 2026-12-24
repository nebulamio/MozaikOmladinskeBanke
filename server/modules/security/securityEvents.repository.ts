import { and, count, desc, eq, gt, inArray, isNotNull, isNull, or, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import {
  eventTypesOf,
  SECURITY_EVENT_STATUS,
  SECURITY_EVENT_VIEW,
  type SecurityEventType,
} from "@shared/constants/securityEvent.const";
import { securityEvents, users } from "@shared/schema/index";
import type { SecurityEventListQuery } from "@shared/validation/security.schema";
import type { DbExecutor } from "../../db/client";
import { isWithinDays } from "../../db/dateRange";
import { containsText } from "../../db/search";
import { matchesPerson, personColumns } from "../access/people.repository";

const reviewer = alias(users, "reviewer");
const { metadata } = securityEvents;

const STATUS_CONDITION: Record<NonNullable<SecurityEventListQuery["status"]>, SQL> = {
  [SECURITY_EVENT_STATUS.NEW]: isNull(securityEvents.reviewedAt),
  [SECURITY_EVENT_STATUS.REVIEWED]: isNotNull(securityEvents.reviewedAt),
};

/** Osoba, adresa i ono što piše u opisu događaja: email iz pokušaja, domen i opseg. */
function matchesSearch(text: string): SQL | undefined {
  return or(
    matchesPerson(text),
    containsText(sql`host(${securityEvents.ip})`, text),
    containsText(sql`concat_ws(' ', ${metadata}->>'email', ${securityEvents.domain}, ${metadata}->>'range')`, text),
  );
}

export async function findEventsPage(executor: DbExecutor, query: SecurityEventListQuery) {
  const { q, view, type, status, createdFrom, createdTo } = query;
  const where = and(
    inArray(securityEvents.type, eventTypesOf(view)),
    type && eq(securityEvents.type, type),
    status && STATUS_CONDITION[status],
    isWithinDays(securityEvents.createdAt, createdFrom, createdTo),
    q ? matchesSearch(q) : undefined,
  );
  const isPerson = eq(users.id, securityEvents.userId);
  const [rows, [counted]] = await Promise.all([
    executor
      .select({
        id: securityEvents.id,
        type: securityEvents.type,
        person: personColumns,
        countryCode: securityEvents.countryCode,
        domain: securityEvents.domain,
        metadata,
        ip: securityEvents.ip,
        userAgent: securityEvents.userAgent,
        createdAt: securityEvents.createdAt,
        reviewedAt: securityEvents.reviewedAt,
        reviewedBy: { firstName: reviewer.firstName, lastName: reviewer.lastName },
      })
      .from(securityEvents)
      .leftJoin(users, isPerson)
      .leftJoin(reviewer, eq(reviewer.id, securityEvents.reviewedBy))
      .where(where)
      .orderBy(desc(securityEvents.createdAt), desc(securityEvents.id))
      .limit(query.pageSize)
      .offset((query.page - 1) * query.pageSize),
    // Osoba je u upitu i kad se samo broji, jer pretraga gleda i njeno ime.
    executor.select({ total: count() }).from(securityEvents).leftJoin(users, isPerson).where(where),
  ]);
  return { rows, total: counted?.total ?? 0 };
}

export async function countRecentEvents(
  executor: DbExecutor,
  types: readonly SecurityEventType[],
  period: SQL,
): Promise<number> {
  return executor.$count(
    securityEvents,
    and(inArray(securityEvents.type, [...types]), gt(securityEvents.createdAt, sql`now() - ${period}`)),
  );
}

export async function countNewAlerts(executor: DbExecutor): Promise<number> {
  const isAlert = inArray(securityEvents.type, eventTypesOf(SECURITY_EVENT_VIEW.ALERTS));
  return executor.$count(securityEvents, and(isAlert, STATUS_CONDITION[SECURITY_EVENT_STATUS.NEW]));
}

export async function findEventType(executor: DbExecutor, id: number): Promise<SecurityEventType | undefined> {
  const [event] = await executor.select({ type: securityEvents.type }).from(securityEvents).where(eq(securityEvents.id, id));
  return event?.type;
}

/** Već pregledano upozorenje čuva prvu oznaku. */
export async function markEventReviewed(executor: DbExecutor, id: number, actorId: number): Promise<void> {
  await executor
    .update(securityEvents)
    .set({ reviewedAt: sql`now()`, reviewedBy: actorId })
    .where(and(eq(securityEvents.id, id), isNull(securityEvents.reviewedAt)));
}
