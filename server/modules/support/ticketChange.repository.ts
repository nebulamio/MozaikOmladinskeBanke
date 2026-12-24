import { eq } from "drizzle-orm";
import { SUPPORT_TICKET_EVENT } from "@shared/constants/support.const";
import { supportTicketEvents, supportTickets } from "@shared/schema/index";
import type { Transaction } from "../../db/client";

const workColumns = {
  status: supportTickets.status,
  priority: supportTickets.priority,
  assignedTo: supportTickets.assignedTo,
  internalNotes: supportTickets.internalNotes,
  notesVersion: supportTickets.notesVersion,
};

/** Zaključan do kraja transakcije, da dvije istovremene izmjene ne upišu pogrešnu historiju. */
export async function lockTicket(tx: Transaction, ticketId: number) {
  const [ticket] = await tx.select(workColumns).from(supportTickets).where(eq(supportTickets.id, ticketId)).for("update");
  return ticket;
}
export type TicketWork = NonNullable<Awaited<ReturnType<typeof lockTicket>>>;

export async function updateTicketWork(tx: Transaction, ticketId: number, change: Partial<TicketWork>): Promise<void> {
  await tx.update(supportTickets).set(change).where(eq(supportTickets.id, ticketId));
}

type NewEvent = Omit<typeof supportTicketEvents.$inferInsert, "id" | "createdAt">;

export async function insertTicketEvent(tx: Transaction, event: NewEvent): Promise<void> {
  await tx.insert(supportTicketEvents).values(event);
}

/** Poruke obrisanog računa postaju nedodijeljene, inače ih niko ne bi našao; svaka to ima u historiji. */
export async function releaseUserTickets(tx: Transaction, userId: number, actorId: number): Promise<void> {
  const released = await tx
    .update(supportTickets)
    .set({ assignedTo: null })
    .where(eq(supportTickets.assignedTo, userId))
    .returning({ ticketId: supportTickets.id });
  if (released.length === 0) return;
  await tx.insert(supportTicketEvents).values(
    released.map(({ ticketId }) => ({ ticketId, actorId, type: SUPPORT_TICKET_EVENT.ASSIGNMENT, oldAssigneeId: userId, newAssigneeId: null })),
  );
}
