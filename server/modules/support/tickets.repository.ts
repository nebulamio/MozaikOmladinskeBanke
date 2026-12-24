import { and, asc, count, desc, eq, isNull, or, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { SUPPORT_ASSIGNEE_FILTER, SUPPORT_TICKET_STATUS } from "@shared/constants/support.const";
import { supportTicketAttachments, supportTicketEvents, supportTickets, users } from "@shared/schema/index";
import type { SupportTicketListQuery } from "@shared/validation/support.schema";
import type { DbExecutor } from "../../db/client";
import { isWithinDays } from "../../db/dateRange";
import { containsText } from "../../db/search";

const sender = alias(users, "sender");
const assignee = alias(users, "assignee");

const listColumns = {
  id: supportTickets.id,
  subject: supportTickets.subject,
  email: supportTickets.email,
  category: supportTickets.category,
  status: supportTickets.status,
  priority: supportTickets.priority,
  createdAt: supportTickets.createdAt,
  // Kolone se navode za svaki alias posebno: po njima Drizzle zna da je osoba iz LEFT JOIN-a `null` kad je nema.
  sender: { id: sender.id, firstName: sender.firstName, lastName: sender.lastName },
  assignee: { id: assignee.id, firstName: assignee.firstName, lastName: assignee.lastName },
};

/** „#184“ ili „184“ nalazi i poruku s tim brojem. Do 9 cifara: toliko uvijek stane u `integer` kolonu. */
const TICKET_NUMBER_PATTERN = /^#?(\d{1,9})$/;

function matchesSearch(text: string): SQL | undefined {
  const searched = sql`${supportTickets.subject} || ' ' || ${supportTickets.email} || ' ' || ${supportTickets.message}
    || ' ' || coalesce(${sender.firstName} || ' ' || ${sender.lastName}, '')`;
  const ticketNumber = TICKET_NUMBER_PATTERN.exec(text)?.[1];
  return or(
    containsText(searched, text),
    ticketNumber === undefined ? undefined : eq(supportTickets.id, Number(ticketNumber)),
  );
}

function matchesAssignee(filter: SupportTicketListQuery["assignee"], viewerId: number): SQL | undefined {
  if (filter === undefined) return undefined;
  if (filter === SUPPORT_ASSIGNEE_FILTER.UNASSIGNED) return isNull(supportTickets.assignedTo);
  return eq(supportTickets.assignedTo, filter === SUPPORT_ASSIGNEE_FILTER.ME ? viewerId : filter);
}

function matchesFilters(query: SupportTicketListQuery, viewerId: number): SQL | undefined {
  const { q, status, category, priority, assignee: assigneeFilter, receivedFrom, receivedTo } = query;
  return and(
    q ? matchesSearch(q) : undefined,
    status && eq(supportTickets.status, status),
    category && eq(supportTickets.category, category),
    priority && eq(supportTickets.priority, priority),
    matchesAssignee(assigneeFilter, viewerId),
    isWithinDays(supportTickets.createdAt, receivedFrom, receivedTo),
  );
}

const isSender = eq(sender.id, supportTickets.userId);
const isAssignee = eq(assignee.id, supportTickets.assignedTo);

export async function findTicketsPage(executor: DbExecutor, query: SupportTicketListQuery, viewerId: number) {
  const where = matchesFilters(query, viewerId);
  const attachmentCount = executor.$count(
    supportTicketAttachments,
    eq(supportTicketAttachments.ticketId, supportTickets.id),
  );
  const [rows, [counted]] = await Promise.all([
    executor
      .select({ ...listColumns, attachmentCount })
      .from(supportTickets)
      .leftJoin(sender, isSender)
      .leftJoin(assignee, isAssignee)
      .where(where)
      .orderBy(desc(supportTickets.createdAt), desc(supportTickets.id))
      .limit(query.pageSize)
      .offset((query.page - 1) * query.pageSize),
    // Pošiljalac je u upitu i kad se samo broji, jer pretraga gleda i njegovo ime.
    executor.select({ total: count() }).from(supportTickets).leftJoin(sender, isSender).where(where),
  ]);
  return { rows, total: counted?.total ?? 0 };
}

export async function findTicketStats(executor: DbExecutor, viewerId: number) {
  const isOpen = sql`${supportTickets.status} = ${SUPPORT_TICKET_STATUS.OPEN}`;
  const countWhere = (condition: SQL) => sql`count(*) FILTER (WHERE ${condition})`.mapWith(Number);
  const [stats] = await executor
    .select({
      open: countWhere(isOpen),
      openAssignedToMe: countWhere(sql`${isOpen} AND ${supportTickets.assignedTo} = ${viewerId}`),
      openUnassigned: countWhere(sql`${isOpen} AND ${supportTickets.assignedTo} IS NULL`),
      resolved: countWhere(sql`${supportTickets.status} = ${SUPPORT_TICKET_STATUS.RESOLVED}`),
    })
    .from(supportTickets);
  if (!stats) throw new Error("Support ticket stats returned no row");
  return stats;
}

export async function findTicket(executor: DbExecutor, ticketId: number) {
  const [row] = await executor
    .select({
      ...listColumns,
      message: supportTickets.message,
      internalNotes: supportTickets.internalNotes,
      notesVersion: supportTickets.notesVersion,
    })
    .from(supportTickets)
    .leftJoin(sender, isSender)
    .leftJoin(assignee, isAssignee)
    .where(eq(supportTickets.id, ticketId));
  return row;
}

export async function findAttachments(executor: DbExecutor, ticketId: number) {
  return executor
    .select({ id: supportTicketAttachments.id, fileName: supportTicketAttachments.fileName })
    .from(supportTicketAttachments)
    .where(eq(supportTicketAttachments.ticketId, ticketId))
    .orderBy(asc(supportTicketAttachments.position));
}

/** Slika se daje samo uz poruku kojoj pripada. */
export async function attachmentExists(executor: DbExecutor, ticketId: number, attachmentId: string): Promise<boolean> {
  const [row] = await executor
    .select({ id: supportTicketAttachments.id })
    .from(supportTicketAttachments)
    .where(and(eq(supportTicketAttachments.id, attachmentId), eq(supportTicketAttachments.ticketId, ticketId)));
  return row !== undefined;
}

const actor = alias(users, "actor");
const oldAssignee = alias(users, "old_assignee");
const newAssignee = alias(users, "new_assignee");

/** Najnovije prvo. */
export async function findEvents(executor: DbExecutor, ticketId: number) {
  return executor
    .select({
      id: supportTicketEvents.id,
      type: supportTicketEvents.type,
      oldValue: supportTicketEvents.oldValue,
      newValue: supportTicketEvents.newValue,
      createdAt: supportTicketEvents.createdAt,
      actor: { firstName: actor.firstName, lastName: actor.lastName },
      oldAssignee: { firstName: oldAssignee.firstName, lastName: oldAssignee.lastName },
      newAssignee: { firstName: newAssignee.firstName, lastName: newAssignee.lastName },
    })
    .from(supportTicketEvents)
    .innerJoin(actor, eq(actor.id, supportTicketEvents.actorId))
    .leftJoin(oldAssignee, eq(oldAssignee.id, supportTicketEvents.oldAssigneeId))
    .leftJoin(newAssignee, eq(newAssignee.id, supportTicketEvents.newAssigneeId))
    .where(eq(supportTicketEvents.ticketId, ticketId))
    .orderBy(desc(supportTicketEvents.id));
}
