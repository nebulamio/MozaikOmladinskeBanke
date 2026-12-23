import { z } from "zod";
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, SEARCH_MAX_LENGTH } from "../constants/list.const";

/** Prazan parametar u adresi je isto što i izostavljen filter. */
export function optionalParam<T extends z.ZodType>(schema: T) {
  return z.preprocess((value) => (value === "" ? undefined : value), schema.optional());
}

/** Najveći `integer` u Postgresu. */
const ID_MAX = 2_147_483_647;

/** ID u JSON tijelu mora biti broj. */
export const bodyIdSchema = z.number().int().positive().max(ID_MAX);
/** ID iz adrese je uvijek tekst. */
export const idSchema = z.string().regex(/^\d+$/).transform(Number).pipe(bodyIdSchema);
export const idParamsSchema = z.object({ id: idSchema });

/** Zajednički parametri svake liste; modul dodaje svoje filtere kroz `.extend`. */
export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1_000_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
  q: optionalParam(z.string().trim().max(SEARCH_MAX_LENGTH)),
});
