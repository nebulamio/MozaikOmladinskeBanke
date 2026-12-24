import { z } from "zod";
import { GRANT_TYPE } from "../constants/bank.const";
import { CALL_SLUG_MAX_LENGTH, CALL_SLUG_PATTERN, CALL_STATUS } from "../constants/call.const";
import { MAX_PAGE_SIZE } from "../constants/list.const";
import { yearParam } from "./dateFields";
import { bodyIdSchema, dateParam, listQuerySchema, optionalParam } from "./list.schema";

/** Lista u administraciji. Status je onaj koji poziv trenutno ima, a period se poredi s datumima prijava. */
export const callListQuerySchema = listQuerySchema.extend({
  grantType: optionalParam(z.enum(GRANT_TYPE)),
  year: optionalParam(yearParam),
  status: optionalParam(z.enum(CALL_STATUS)),
  applicationsFrom: dateParam,
  applicationsTo: dateParam,
});
export type CallListQuery = z.infer<typeof callListQuerySchema>;

/** Banke koje se nude u formi poziva; uz `callId` i one koje poziv već ima. */
export const callBankOptionsQuerySchema = z.object({
  year: yearParam,
  grantType: z.enum(GRANT_TYPE),
  callId: optionalParam(z.coerce.number().pipe(bodyIdSchema)),
});
export type CallBankOptionsQuery = z.infer<typeof callBankOptionsQuerySchema>;

/** Javna lista: jedan status po zahtjevu, jer stranica svaki prikazuje u svom dijelu. */
export const publicCallListQuerySchema = z.object({
  page: listQuerySchema.shape.page,
  pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(MAX_PAGE_SIZE),
  status: z.enum(CALL_STATUS),
  grantType: optionalParam(z.enum(GRANT_TYPE)),
});
export type PublicCallListQuery = z.infer<typeof publicCallListQuerySchema>;

export const callSlugParamsSchema = z.object({
  slug: z.string().max(CALL_SLUG_MAX_LENGTH).regex(CALL_SLUG_PATTERN),
});
