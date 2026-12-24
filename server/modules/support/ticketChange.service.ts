import {
  SUPPORT_TICKET_EVENT,
  type SupportTicketPriority,
  type SupportTicketStatus,
} from "@shared/constants/support.const";
import { db, type Transaction } from "../../db/client";
import type { TicketNotesUpdate } from "@shared/validation/support.schema";
import { canBeAssigned } from "./assignees.repository";
import { assigneeUnavailable, notesChangedElsewhere, ticketNotFound } from "./supportErrors";
import { insertTicketEvent, lockTicket, updateTicketWork, type TicketWork } from "./ticketChange.repository";

/** Ko mijenja koju poruku. */
export interface TicketChange {
  actorId: number;
  ticketId: number;
}

/** Izmjena i njen zapis u historiji idu zajedno; izmjena koja ništa ne mijenja ne ostavlja zapis. */
function changeTicket<Result = void>(
  { ticketId }: TicketChange,
  change: (tx: Transaction, current: TicketWork) => Promise<Result>,
): Promise<Result> {
  return db.transaction(async (tx) => {
    const current = await lockTicket(tx, ticketId);
    if (!current) throw ticketNotFound();
    return change(tx, current);
  });
}

export async function changeStatus(target: TicketChange, status: SupportTicketStatus): Promise<void> {
  await changeTicket(target, async (tx, current) => {
    if (current.status === status) return;
    await updateTicketWork(tx, target.ticketId, { status });
    await insertTicketEvent(tx, {
      ...target,
      type: SUPPORT_TICKET_EVENT.STATUS,
      oldValue: current.status,
      newValue: status,
    });
  });
}

export async function changePriority(target: TicketChange, priority: SupportTicketPriority): Promise<void> {
  await changeTicket(target, async (tx, current) => {
    if (current.priority === priority) return;
    await updateTicketWork(tx, target.ticketId, { priority });
    await insertTicketEvent(tx, {
      ...target,
      type: SUPPORT_TICKET_EVENT.PRIORITY,
      oldValue: current.priority,
      newValue: priority,
    });
  });
}

/** `null` uklanja dodjelu. */
export async function assignTicket(target: TicketChange, assigneeId: number | null): Promise<void> {
  await changeTicket(target, async (tx, current) => {
    if (current.assignedTo === assigneeId) return;
    if (assigneeId !== null && !(await canBeAssigned(tx, assigneeId))) throw assigneeUnavailable();
    await updateTicketWork(tx, target.ticketId, { assignedTo: assigneeId });
    await insertTicketEvent(tx, {
      ...target,
      type: SUPPORT_TICKET_EVENT.ASSIGNMENT,
      oldAssigneeId: current.assignedTo,
      newAssigneeId: assigneeId,
    });
  });
}

export function takeTicket(target: TicketChange): Promise<void> {
  return assignTicket(target, target.actorId);
}

/**
 * Prazan tekst briše napomene; u historiju ide samo da su izmijenjene. Izmjena nad tekstom koji je u međuvremenu
 * promijenila druga osoba se odbija. Vraća verziju za sljedeću izmjenu.
 */
export function saveNotes(target: TicketChange, { internalNotes: text, version }: TicketNotesUpdate): Promise<number> {
  const internalNotes = text || null;
  return changeTicket(target, async (tx, current) => {
    if (current.notesVersion !== version) throw notesChangedElsewhere();
    if (current.internalNotes === internalNotes) return version;
    const notesVersion = version + 1;
    await updateTicketWork(tx, target.ticketId, { internalNotes, notesVersion });
    await insertTicketEvent(tx, { ...target, type: SUPPORT_TICKET_EVENT.NOTES });
    return notesVersion;
  });
}
