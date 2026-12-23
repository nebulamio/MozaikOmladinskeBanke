import { z } from "zod";
import {
  BANK_ADDRESS_MAX_LENGTH,
  BANK_CODE_MAX_LENGTH,
  BANK_FOUNDED_YEAR_MAX,
  BANK_FOUNDED_YEAR_MIN,
  BANK_PLACE_MAX_LENGTH,
  BANK_STATUS,
  BANK_YEAR_MAX,
  BANK_YEAR_MIN,
  MUNICIPALITY_TYPE,
} from "../constants/bank.const";
import { ErrorKey } from "../constants/errorKeys.const";
import { listQuerySchema, optionalParam } from "./list.schema";
import { cleanText, optionalText, requiredText } from "./text";

const KEY = ErrorKey.VALIDATION;

/** Isti naziv mora uvijek biti isti zapis, inače jedinstveni indeks propusti duplikat. */
const singleSpaced = (value: string) => cleanText(value).normalize("NFC").replace(/\s+/g, " ");

/** Forma daje tekst, a API broj. */
const foundedYear = z.preprocess(
  (value) => (typeof value === "string" ? (value.trim() === "" ? null : Number(value)) : value),
  z
    .number({ error: KEY.FOUNDED_YEAR_INVALID })
    .int({ error: KEY.FOUNDED_YEAR_INVALID })
    .min(BANK_FOUNDED_YEAR_MIN, { error: KEY.FOUNDED_YEAR_INVALID })
    .max(BANK_FOUNDED_YEAR_MAX, { error: KEY.FOUNDED_YEAR_INVALID })
    .nullable(),
);

export const bankListQuerySchema = listQuerySchema.extend({
  status: optionalParam(z.enum(BANK_STATUS)),
  year: optionalParam(z.coerce.number().int().min(BANK_YEAR_MIN).max(BANK_YEAR_MAX)),
});
export type BankListQuery = z.infer<typeof bankListQuerySchema>;

export const bankSchema = z.object({
  place: requiredText(KEY.BANK_PLACE_REQUIRED, KEY.TEXT_TOO_LONG, BANK_PLACE_MAX_LENGTH, singleSpaced),
  municipalityType: z.enum(MUNICIPALITY_TYPE, { error: KEY.MUNICIPALITY_TYPE_REQUIRED }),
  code: optionalText(BANK_CODE_MAX_LENGTH, (value) => singleSpaced(value).toUpperCase()),
  status: z.enum(BANK_STATUS, { error: KEY.BANK_STATUS_REQUIRED }),
  foundedYear,
  address: optionalText(BANK_ADDRESS_MAX_LENGTH),
});
export type BankInput = z.infer<typeof bankSchema>;

/** Verzija s kojom je forma otvorena; u bazi je `integer`. */
export const versionSchema = z.int32().min(1);

export const bankUpdateSchema = bankSchema.extend({ version: versionSchema });
export type BankUpdate = z.infer<typeof bankUpdateSchema>;
