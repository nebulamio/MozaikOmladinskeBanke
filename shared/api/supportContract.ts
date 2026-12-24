import type {
  SUPPORT_TICKET_EVENT,
  SupportTicketCategory,
  SupportTicketPriority,
  SupportTicketStatus,
} from "../constants/support.const";
/** Osoba s računom: ko je poslao poruku ili ko na njoj radi. Email računa se ne daje; adresa za odgovor je na poruci. */
export interface SupportPerson {
  id: number;
  firstName: string;
  lastName: string;
}

export interface SupportTicketListItem {
  id: number;
  subject: string;
  /** Adresa za odgovor. */
  email: string;
  /** `null`: poruku je poslao posjetilac bez prijave. */
  sender: SupportPerson | null;
  category: SupportTicketCategory;
  status: SupportTicketStatus;
  priority: SupportTicketPriority;
  assignee: SupportPerson | null;
  attachmentCount: number;
  /** ISO. */
  createdAt: string;
}

export interface SupportTicketAttachment {
  id: string;
  fileName: string;
}

interface EventBase {
  id: number;
  /** Ime i prezime osobe koja je napravila izmjenu. */
  actorName: string;
  /** ISO. */
  createdAt: string;
}

export type SupportTicketEvent = EventBase &
  (
    | { type: typeof SUPPORT_TICKET_EVENT.STATUS; from: SupportTicketStatus; to: SupportTicketStatus }
    | { type: typeof SUPPORT_TICKET_EVENT.PRIORITY; from: SupportTicketPriority; to: SupportTicketPriority }
    /** Imena; `null` znači bez dodjele. */
    | { type: typeof SUPPORT_TICKET_EVENT.ASSIGNMENT; from: string | null; to: string | null }
    | { type: typeof SUPPORT_TICKET_EVENT.NOTES }
  );

export interface SupportTicketDetails extends SupportTicketListItem {
  message: string;
  internalNotes: string | null;
  /** Šalje se nazad uz izmjenu napomena. */
  notesVersion: number;
  attachments: SupportTicketAttachment[];
  /** Najnovije prvo. */
  events: SupportTicketEvent[];
}

/** Odgovor na izmjenu napomena: verzija za sljedeću izmjenu. */
export interface SupportTicketNotesSaved {
  notesVersion: number;
}

/** Brojevi iznad liste; ne zavise od filtera. */
export interface SupportTicketStats {
  open: number;
  openAssignedToMe: number;
  openUnassigned: number;
  resolved: number;
}
