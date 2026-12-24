import type { SupportTicketEvent } from "@shared/api/supportContract";
import {
  SUPPORT_TICKET_EVENT,
  SUPPORT_TICKET_PRIORITY,
  SUPPORT_TICKET_STATUS,
  type SupportTicketPriority,
  type SupportTicketStatus,
} from "@shared/constants/support.const";
import type { findEvents } from "./tickets.repository";

type EventRow = Awaited<ReturnType<typeof findEvents>>[number];
type PersonName = EventRow["actor"];

const fullName = ({ firstName, lastName }: PersonName) => `${firstName} ${lastName}`;

function isEnumValue<Value extends string>(values: Record<string, Value>, value: string | null): value is Value {
  return Object.values(values).some((allowed) => allowed === value);
}

/** CHECK u bazi ne dozvoljava drugačiji red; ovo samo sužava tip. */
function valuesOf<Value extends string>(values: Record<string, Value>, row: EventRow): { from: Value; to: Value } {
  const { oldValue, newValue } = row;
  if (!isEnumValue(values, oldValue) || !isEnumValue(values, newValue)) {
    throw new Error(`Support ticket event ${row.id} has values that do not match its type`);
  }
  return { from: oldValue, to: newValue };
}

export function toTicketEvent(row: EventRow): SupportTicketEvent {
  const base = { id: row.id, actorName: fullName(row.actor), createdAt: row.createdAt.toISOString() };
  switch (row.type) {
    case SUPPORT_TICKET_EVENT.STATUS:
      return { ...base, type: row.type, ...valuesOf<SupportTicketStatus>(SUPPORT_TICKET_STATUS, row) };
    case SUPPORT_TICKET_EVENT.PRIORITY:
      return { ...base, type: row.type, ...valuesOf<SupportTicketPriority>(SUPPORT_TICKET_PRIORITY, row) };
    case SUPPORT_TICKET_EVENT.ASSIGNMENT:
      return {
        ...base,
        type: row.type,
        from: row.oldAssignee && fullName(row.oldAssignee),
        to: row.newAssignee && fullName(row.newAssignee),
      };
    case SUPPORT_TICKET_EVENT.NOTES:
      return { ...base, type: row.type };
    default:
      return row.type satisfies never;
  }
}
