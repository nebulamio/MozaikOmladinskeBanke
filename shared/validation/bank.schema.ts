import { z } from "zod";
import {
  BANK_ADDRESS_MAX_LENGTH,
  BANK_CODE_MAX_LENGTH,
  BANK_FOUNDED_YEAR_MAX,
  BANK_FOUNDED_YEAR_MIN,
  BANK_PLACE_MAX_LENGTH,
  BANK_STATUS,
  MUNICIPALITY_TYPE,
} from "../constants/bank.const";
import { ErrorKey } from "../constants/errorKeys.const";
import { listQuerySchema, optionalParam } from "./list.schema";
import { cleanText, requiredText } from "./text";

const KEY = ErrorKey.VALIDATION;

/** Isti naziv mora uvijek biti isti zapis, inače jedinstveni indeks propusti duplikat. */
const singleSpaced = (value: string) => cleanText(value).normalize("NFC").replace(/\s+/g, " ");

/** Prazno polje se čuva kao `null`; shema prima i već pripremljenu vrijednost, jer je klijent šalje takvu. */
function optionalText(maxLength: number, clean: (value: string) => string = cleanText) {
  return z
    .string()
    .overwrite(clean)
    .max(maxLength, { error: KEY.TEXT_TOO_LONG })
    .nullable()
    .transform((value) => value || null);
}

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

export const bankListQuerySchema = listQuerySchema.extend({ status: optionalParam(z.enum(BANK_STATUS)) });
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

/** `version` je ona koju je osoba otvorila. */
export const bankUpdateSchema = bankSchema.extend({ version: z.int32().min(1) });
export type BankUpdate = z.infer<typeof bankUpdateSchema>;
