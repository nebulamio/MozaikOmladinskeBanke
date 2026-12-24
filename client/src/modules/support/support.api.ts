import type { ListResponse } from "@shared/api/listContract";
import type {
  SupportPerson,
  SupportTicketDetails,
  SupportTicketListItem,
  SupportTicketNotesSaved,
  SupportTicketStats,
} from "@shared/api/supportContract";
import { API_ROUTES, withId } from "@shared/constants/apiRoutes.const";
import type { SupportTicketPriority, SupportTicketStatus } from "@shared/constants/support.const";
import type { SupportTicketListQuery, TicketNotesUpdate } from "@shared/validation/support.schema";
import { apiGet, apiPostAction, apiPut, apiPutWithResult } from "../../api/apiClient";

const { SUPPORT } = API_ROUTES;

export const fetchTickets = (query: Partial<SupportTicketListQuery>) =>
  apiGet<ListResponse<SupportTicketListItem>>(SUPPORT.TICKETS, query);
export const fetchTicketStats = () => apiGet<SupportTicketStats>(SUPPORT.STATS);
export const fetchAssignees = () => apiGet<SupportPerson[]>(SUPPORT.ASSIGNEES);
export const fetchTicket = (id: number) => apiGet<SupportTicketDetails>(withId(SUPPORT.DETAILS, id));

/** Adresa slike; browser je učitava sam, uz kolačić sesije. */
export const attachmentUrl = (ticketId: number, attachmentId: string) =>
  withId(SUPPORT.ATTACHMENT, ticketId).replace(":attachmentId", attachmentId);

export const changeTicketStatus = (id: number, status: SupportTicketStatus) =>
  apiPut(withId(SUPPORT.STATUS, id), { status });
export const changeTicketPriority = (id: number, priority: SupportTicketPriority) =>
  apiPut(withId(SUPPORT.PRIORITY, id), { priority });
export const assignTicket = (id: number, assigneeId: number | null) =>
  apiPut(withId(SUPPORT.ASSIGNEE, id), { assigneeId });
export const takeTicket = (id: number) => apiPostAction(withId(SUPPORT.TAKE, id));
export const saveTicketNotes = (id: number, input: TicketNotesUpdate) =>
  apiPutWithResult<SupportTicketNotesSaved>(withId(SUPPORT.NOTES, id), input);
