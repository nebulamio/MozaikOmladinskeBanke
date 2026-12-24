import type { ListResponse } from "@shared/api/listContract";
import type {
  SupportPerson,
  SupportTicketDetails,
  SupportTicketListItem,
  SupportTicketStats,
} from "@shared/api/supportContract";
import type { SupportTicketListQuery } from "@shared/validation/support.schema";
import { db } from "../../db/client";
import { readStoredFile } from "../../storage/fileStorage";
import { findAssignees } from "./assignees.repository";
import { attachmentStorageKey } from "./attachmentKey";
import { attachmentNotFound, ticketNotFound } from "./supportErrors";
import { toTicketEvent } from "./ticketEvent";
import {
  attachmentExists,
  findAttachments,
  findEvents,
  findTicket,
  findTicketsPage,
  findTicketStats,
} from "./tickets.repository";

/** `viewerId` određuje šta znači filter „meni“. */
export async function listTickets(
  query: SupportTicketListQuery,
  viewerId: number,
): Promise<ListResponse<SupportTicketListItem>> {
  const { rows, total } = await findTicketsPage(db, query, viewerId);
  const items = rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
  return { items, total, page: query.page, pageSize: query.pageSize };
}

export function getTicketStats(viewerId: number): Promise<SupportTicketStats> {
  return findTicketStats(db, viewerId);
}

export function listAssignees(): Promise<SupportPerson[]> {
  return findAssignees(db);
}

export async function getTicket(ticketId: number): Promise<SupportTicketDetails> {
  const [ticket, attachments, events] = await Promise.all([
    findTicket(db, ticketId),
    findAttachments(db, ticketId),
    findEvents(db, ticketId),
  ]);
  if (!ticket) throw ticketNotFound();
  return {
    ...ticket,
    createdAt: ticket.createdAt.toISOString(),
    attachmentCount: attachments.length,
    attachments,
    events: events.map(toTicketEvent),
  };
}

export async function readAttachment(ticketId: number, attachmentId: string): Promise<Buffer> {
  if (!(await attachmentExists(db, ticketId, attachmentId))) throw attachmentNotFound();
  const content = await readStoredFile(attachmentStorageKey(attachmentId));
  if (!content) throw attachmentNotFound();
  return content;
}
