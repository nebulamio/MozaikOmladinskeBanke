import { eq } from "drizzle-orm";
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
