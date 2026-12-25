import { z } from "zod";
import { cleanText } from "./text";
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, SEARCH_MAX_LENGTH } from "../constants/list.const";

/** Prazan parametar u adresi je isto što i izostavljen filter. */
export function optionalParam<T extends z.ZodType>(schema: T) {
  return z.preprocess((value) => (value === "" ? undefined : value), schema.optional());
}

/** Postgres nema godinu 0. */
const DATE_MIN = "0001-01-01";

/** Datum iz filtera, `YYYY-MM-DD`. */
export const dateParam = optionalParam(z.iso.date().refine((date) => date >= DATE_MIN));

/** Najveći `integer` u Postgresu. */
const ID_MAX = 2_147_483_647;

/** ID u JSON tijelu mora biti broj. */
export const bodyIdSchema = z.number().int().positive().max(ID_MAX);
/** ID iz adrese je uvijek tekst. */
export const idSchema = z.string().regex(/^\d+$/).transform(Number).pipe(bodyIdSchema);
export const idParamsSchema = z.object({ id: idSchema });

/** Verzija s kojom je forma otvorena; u bazi je `integer`. */
export const versionSchema = z.int32().min(1);

/** Zajednički parametri svake liste; modul dodaje svoje filtere kroz `.extend`. */
export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1_000_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
  q: optionalParam(z.string().overwrite(cleanText).max(SEARCH_MAX_LENGTH)),
});
