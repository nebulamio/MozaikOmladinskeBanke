import { eq, or } from "drizzle-orm";
import { DELETED_USER } from "@shared/constants/user.const";
import { supportTicketAttachments, supportTickets } from "@shared/schema/index";
import type { DbExecutor, Transaction } from "../../db/client";

type NewTicket = typeof supportTickets.$inferInsert;
type NewAttachment = Omit<typeof supportTicketAttachments.$inferInsert, "ticketId">;

export async function insertTicket(executor: DbExecutor, ticket: NewTicket): Promise<number> {
  const [created] = await executor.insert(supportTickets).values(ticket).returning({ id: supportTickets.id });
  if (!created) throw new Error("Support ticket insert returned no row");
  return created.id;
}

export async function insertAttachments(
  executor: DbExecutor,
  ticketId: number,
  attachments: readonly NewAttachment[],
): Promise<void> {
  if (attachments.length === 0) return;
  await executor.insert(supportTicketAttachments).values(attachments.map((attachment) => ({ ...attachment, ticketId })));
}

/**
 * Poslije brisanja računa: poruke ostaju, ali bez adrese za odgovor. Traži se i po emailu,
 * jer je osoba poruku mogla poslati bez prijave. Brisanje je rijetko, pa je pregled bez indeksa prihvatljiv.
 */
export async function anonymiseUserTickets(tx: Transaction, userId: number, email: string): Promise<void> {
  await tx
    .update(supportTickets)
    .set({ email: DELETED_USER.email(userId) })
    .where(or(eq(supportTickets.userId, userId), eq(supportTickets.email, email)));
}
