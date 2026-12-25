import { z } from "zod";
import { ErrorKey } from "../constants/errorKeys.const";
import { SLUG_MAX_LENGTH, SLUG_PATTERN } from "../constants/slug.const";
import { requiredText } from "./text";

const KEY = ErrorKey.VALIDATION;

/** Adresa stranice u formi. */
export const slugSchema = requiredText(KEY.SLUG_REQUIRED, KEY.TEXT_TOO_LONG, SLUG_MAX_LENGTH).refine(
  (value) => SLUG_PATTERN.test(value),
  { error: KEY.SLUG_INVALID },
);

/** `:slug` u putanji javne rute. */
export const slugParamsSchema = z.object({ slug: z.string().max(SLUG_MAX_LENGTH).regex(SLUG_PATTERN) });
