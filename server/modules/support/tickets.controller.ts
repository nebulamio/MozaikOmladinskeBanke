import type { Request, Response } from "express";
import type { ListResponse } from "@shared/api/listContract";
import type {
  SupportPerson,
  SupportTicketDetails,
  SupportTicketListItem,
  SupportTicketNotesSaved,
  SupportTicketStats,
} from "@shared/api/supportContract";
import { idParamsSchema } from "@shared/validation/list.schema";
import {
  attachmentParamsSchema,
  supportTicketListQuerySchema,
  ticketAssigneeSchema,
  ticketNotesUpdateSchema,
  ticketPrioritySchema,
  ticketStatusSchema,
} from "@shared/validation/support.schema";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import type { AuthenticatedSession } from "../auth/session.service";
import { STORED_IMAGE_TYPE } from "../images/imageProcessing";
import {
  assignTicket,
  changePriority,
  changeStatus,
  saveNotes,
  takeTicket,
  type TicketChange,
} from "./ticketChange.service";
import { getTicket, getTicketStats, listAssignees, listTickets, readAttachment } from "./tickets.service";

export async function handleList(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const body: ListResponse<SupportTicketListItem> = await listTickets(
    parseInput(supportTicketListQuerySchema, req.query),
    user.id,
  );
  res.json(body);
}

export async function handleStats(_req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const body: SupportTicketStats = await getTicketStats(user.id);
  res.json(body);
}

export async function handleAssignees(_req: Request, res: Response): Promise<void> {
  const body: SupportPerson[] = await listAssignees();
  res.json(body);
}

export async function handleDetails(req: Request, res: Response): Promise<void> {
  const body: SupportTicketDetails = await getTicket(parseInput(idParamsSchema, req.params).id);
  res.json(body);
}

export async function handleAttachment(req: Request, res: Response): Promise<void> {
  const { id, attachmentId } = parseInput(attachmentParamsSchema, req.params);
  const content = await readAttachment(id, attachmentId);
  // Privatna je; `no-store` već nose svi API odgovori.
  res.type(STORED_IMAGE_TYPE).send(content);
}

/** Izmjena jedne poruke: ko i koju čita se isto, a tijelo zahtjeva svaka radnja provjerava svojom shemom. */
function handleChange(change: (target: TicketChange, body: unknown) => Promise<void>) {
  return async (req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> => {
    await change({ actorId: user.id, ticketId: parseInput(idParamsSchema, req.params).id }, req.body);
    res.status(HTTP_STATUS.NO_CONTENT).end();
  };
}

export const handleStatus = handleChange((target, body) =>
  changeStatus(target, parseInput(ticketStatusSchema, body).status),
);
export const handlePriority = handleChange((target, body) =>
  changePriority(target, parseInput(ticketPrioritySchema, body).priority),
);
export const handleAssign = handleChange((target, body) =>
  assignTicket(target, parseInput(ticketAssigneeSchema, body).assigneeId),
);
export const handleTake = handleChange((target) => takeTicket(target));

export async function handleNotes(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const target = { actorId: user.id, ticketId: parseInput(idParamsSchema, req.params).id };
  const body: SupportTicketNotesSaved = {
    notesVersion: await saveNotes(target, parseInput(ticketNotesUpdateSchema, req.body)),
  };
  res.json(body);
}
