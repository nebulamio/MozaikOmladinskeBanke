import { z } from "zod";
import { BANK_YEAR_MAX, BANK_YEAR_MIN } from "../constants/bank.const";
import { ErrorKey } from "../constants/errorKeys.const";

/** Godina banke ili poziva iz adrese ili iz forme. */
export const yearParam = z.coerce.number().int().min(BANK_YEAR_MIN).max(BANK_YEAR_MAX);

/** Neobavezan datum iz forme (`YYYY-MM-DD`); prazno polje je `null`. Postgres nema godinu 0. */
export const optionalDay = z.preprocess(
  (value) => (value === "" ? null : value),
  z.iso
    .date({ error: ErrorKey.VALIDATION.DATE_INVALID })
    .refine((value) => value >= "0001-01-01", { error: ErrorKey.VALIDATION.DATE_INVALID })
    .nullable(),
);
