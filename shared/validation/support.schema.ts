import { z } from "zod";
import { ErrorKey } from "../constants/errorKeys.const";
import {
  SUPPORT_MESSAGE_MAX_LENGTH,
  SUPPORT_MESSAGE_MIN_LENGTH,
  SUPPORT_ASSIGNEE_FILTER,
  SUPPORT_NOTES_MAX_LENGTH,
  SUPPORT_TICKET_PRIORITY,
  SUPPORT_TICKET_STATUS,
  SUPPORT_SUBJECT_MAX_LENGTH,
  SUPPORT_SUBJECT_MIN_LENGTH,
  SUPPORT_TICKET_CATEGORY,
} from "../constants/support.const";
import { emailField } from "./auth.schema";
import { versionSchema } from "./bank.schema";
import { bodyIdSchema, dateParam, idSchema, listQuerySchema, optionalParam } from "./list.schema";
import { boundedText, cleanMultilineText } from "./text";

const KEY = ErrorKey.VALIDATION;
const NO_CATEGORY = "";

/** Poruka iz obrasca „Kontaktiraj nas“. Prijavljenoj osobi server u `email` stavlja email računa. */
export const supportTicketSchema = z.object({
  email: emailField,
  /** Bez izbora: Općenito. */
  category: z
    .union([z.literal(NO_CATEGORY), z.enum(SUPPORT_TICKET_CATEGORY)], { error: KEY.SUPPORT_CATEGORY_UNKNOWN })
    .transform((category) => category || SUPPORT_TICKET_CATEGORY.GENERAL),
  subject: boundedText({
    min: SUPPORT_SUBJECT_MIN_LENGTH,
    max: SUPPORT_SUBJECT_MAX_LENGTH,
    tooShort: KEY.SUPPORT_SUBJECT_TOO_SHORT,
    tooLong: KEY.SUPPORT_SUBJECT_TOO_LONG,
  }),
  message: boundedText({
    min: SUPPORT_MESSAGE_MIN_LENGTH,
    max: SUPPORT_MESSAGE_MAX_LENGTH,
    tooShort: KEY.SUPPORT_MESSAGE_TOO_SHORT,
    tooLong: KEY.SUPPORT_MESSAGE_TOO_LONG,
    clean: cleanMultilineText,
  }),
});
/** Vrijednosti forme: kategorija može biti neizabrana. */
export type SupportTicketFormValues = z.input<typeof supportTicketSchema>;
export type SupportTicketInput = z.infer<typeof supportTicketSchema>;

/** Filteri liste na ekranu Podrška; „Dodijeljeno“ je „meni“, „nedodijeljeni“ ili ID osobe. */
export const supportTicketListQuerySchema = listQuerySchema.extend({
  status: optionalParam(z.enum(SUPPORT_TICKET_STATUS)),
  category: optionalParam(z.enum(SUPPORT_TICKET_CATEGORY)),
  priority: optionalParam(z.enum(SUPPORT_TICKET_PRIORITY)),
  assignee: optionalParam(z.union([z.enum(SUPPORT_ASSIGNEE_FILTER), idSchema])),
  receivedFrom: dateParam,
  receivedTo: dateParam,
});
export type SupportTicketListQuery = z.infer<typeof supportTicketListQuerySchema>;

export const attachmentParamsSchema = z.object({ id: idSchema, attachmentId: z.uuid() });

// Vrijednosti bira ekran, pa pogrešna znači neispravan zahtjev, a ne grešku osobe uz polje.
export const ticketStatusSchema = z.object({ status: z.enum(SUPPORT_TICKET_STATUS) });
export const ticketPrioritySchema = z.object({ priority: z.enum(SUPPORT_TICKET_PRIORITY) });
/** `null` uklanja dodjelu. */
export const ticketAssigneeSchema = z.object({ assigneeId: bodyIdSchema.nullable() });

/** Prazan tekst briše napomene. */
export const ticketNotesSchema = z.object({
  internalNotes: z
    .string()
    .overwrite(cleanMultilineText)
    .max(SUPPORT_NOTES_MAX_LENGTH, { error: KEY.SUPPORT_NOTES_TOO_LONG }),
});
export type TicketNotesInput = z.infer<typeof ticketNotesSchema>;
/** Uz tekst ide verzija napomena od koje je osoba krenula. */
export const ticketNotesUpdateSchema = ticketNotesSchema.extend({ version: versionSchema });
export type TicketNotesUpdate = z.infer<typeof ticketNotesUpdateSchema>;
