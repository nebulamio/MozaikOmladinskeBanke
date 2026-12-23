import { supportTicketAttachments, supportTickets } from "@shared/schema/index";
import type { DbExecutor } from "../../db/client";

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
