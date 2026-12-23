import { IMAGE_UPLOAD_TYPES } from "./image.const";

/** Kategorije poruke iz obrasca „Kontaktiraj nas“; iste vrijednosti kao u starom sistemu. */
export const SUPPORT_TICKET_CATEGORY = {
  GENERAL: "general",
  TECHNICAL: "technical",
  PROFILE: "profile",
  GRANTS: "grants",
  BILLING: "billing",
  DONATIONS: "donations",
} as const;
export type SupportTicketCategory = (typeof SUPPORT_TICKET_CATEGORY)[keyof typeof SUPPORT_TICKET_CATEGORY];

/** Dužine se mjere na sređenom tekstu, kao u starom sistemu. */
export const SUPPORT_SUBJECT_MIN_LENGTH = 5;
export const SUPPORT_SUBJECT_MAX_LENGTH = 200;
export const SUPPORT_MESSAGE_MIN_LENGTH = 10;
export const SUPPORT_MESSAGE_MAX_LENGTH = 5000;

/** Slike uz poruku nisu obavezne; video se ne prima. */
export const SUPPORT_ATTACHMENT_TYPES = IMAGE_UPLOAD_TYPES;
export const SUPPORT_ATTACHMENT_MAX_COUNT = 3;
export const SUPPORT_ATTACHMENT_MAX_MEGABYTES = 5;
export const SUPPORT_ATTACHMENT_MAX_BYTES = SUPPORT_ATTACHMENT_MAX_MEGABYTES * 1024 * 1024;
export const SUPPORT_ATTACHMENT_NAME_MAX_LENGTH = 200;

/** Polja forme koja nisu u shemi poruke. */
export const SUPPORT_FORM_FIELD = {
  ATTACHMENTS: "attachments",
  /**
   * Skriveno polje: čovjek ga ne vidi, a botovi popunjavaju sva polja. Ime ne liči ni na jedan podatak
   * koji browser ili upravitelj lozinki sam upisuje, jer bi tada poruka stvarne osobe bila odbačena.
   */
  HONEYPOT: "support_ref_check",
} as const;
