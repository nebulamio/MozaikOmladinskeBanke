import { z } from "zod";
import { ErrorKey } from "../constants/errorKeys.const";
import {
  SUPPORT_MESSAGE_MAX_LENGTH,
  SUPPORT_MESSAGE_MIN_LENGTH,
  SUPPORT_SUBJECT_MAX_LENGTH,
  SUPPORT_SUBJECT_MIN_LENGTH,
  SUPPORT_TICKET_CATEGORY,
} from "../constants/support.const";
import { emailField } from "./auth.schema";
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
