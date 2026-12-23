import { z } from "zod";
import {
  BANK_AMOUNT_MAX,
  BANK_YEAR_DESCRIPTION_MAX_LENGTH,
  BANK_YEAR_MAX,
  BANK_YEAR_MIN,
  BLUE_GRANT_DEFAULT_MAX_AMOUNT,
  BLUE_GRANT_DEFAULT_MIN_AMOUNT,
  FUNDING_PACKAGE_MAX_LENGTH,
  MUNICIPALITY_PERSON_NAME_MAX_LENGTH,
  MUNICIPALITY_PHONE_MAX_LENGTH,
  PROTOCOL_MAX_LENGTH,
} from "../constants/bank.const";
import { ErrorKey } from "../constants/errorKeys.const";
import { EMAIL_MAX_LENGTH } from "../constants/user.const";
import { versionSchema } from "./bank.schema";
import { idSchema } from "./list.schema";
import { cleanMultilineText, optionalText } from "./text";

const KEY = ErrorKey.VALIDATION;

/** „1500,50“ i „1500.50“; „1.500“ se odbija, jer se ne zna je li hiljadu i po ili jedan i po. */
const AMOUNT_PATTERN = /^\d+(?:[.,]\d{1,2})?$/;
const COUNT_PATTERN = /^\d+$/;

/** Tekst iz forme u broj: prazno je `null`, a neispravno `NaN`, koji shema odbija. */
function parseNumber(value: unknown, pattern: RegExp): unknown {
  if (typeof value !== "string") return value;
  const text = value.trim();
  if (text === "") return null;
  return pattern.test(text) ? Number(text.replace(",", ".")) : Number.NaN;
}

const amount = z.preprocess(
  (value) => parseNumber(value, AMOUNT_PATTERN),
  z
    .number({ error: KEY.AMOUNT_INVALID })
    .min(0, { error: KEY.AMOUNT_INVALID })
    .max(BANK_AMOUNT_MAX, { error: KEY.AMOUNT_INVALID })
    // Broj iz JSON-a ne prolazi kroz AMOUNT_PATTERN, a baza bi treću decimalu tiho zaokružila.
    .refine((value) => Number(value.toFixed(2)) === value, { error: KEY.AMOUNT_INVALID })
    .nullable(),
);

const count = z.preprocess(
  (value) => parseNumber(value, COUNT_PATTERN),
  z.int32({ error: KEY.COUNT_INVALID }).min(0, { error: KEY.COUNT_INVALID }).nullable(),
);

/** Postgres nema godinu 0. */
const date = z.preprocess(
  (value) => (value === "" ? null : value),
  z.iso
    .date({ error: KEY.DATE_INVALID })
    .refine((value) => value >= "0001-01-01", { error: KEY.DATE_INVALID })
    .nullable(),
);

const personName = () => optionalText(MUNICIPALITY_PERSON_NAME_MAX_LENGTH);

/** Prazan ili nulti iznos plavog granta znači zadani iznos. */
export function blueGrantLimits(input: { blueMinAmount: number | null; blueMaxAmount: number | null }) {
  return {
    min: input.blueMinAmount || BLUE_GRANT_DEFAULT_MIN_AMOUNT,
    max: input.blueMaxAmount || BLUE_GRANT_DEFAULT_MAX_AMOUNT,
  };
}

/** Podaci godine; kao u starom sistemu, nijedno polje nije obavezno. */
export const bankYearDetailsSchema = z
  .object({
    fundingPackage: optionalText(FUNDING_PACKAGE_MAX_LENGTH),
    description: optionalText(BANK_YEAR_DESCRIPTION_MAX_LENGTH, cleanMultilineText),
    oogProtocol: optionalText(PROTOCOL_MAX_LENGTH),
    oogProtocolDate: date,
    fmProtocol: optionalText(PROTOCOL_MAX_LENGTH),
    fmProtocolDate: date,
    mayorName: personName(),
    mayorPhone: optionalText(MUNICIPALITY_PHONE_MAX_LENGTH),
    mayorEmail: optionalText(EMAIL_MAX_LENGTH),
    representativeName: personName(),
    orangePlannedCount: count,
    orangeMinAmount: amount,
    orangeMaxAmount: amount,
    bluePlannedCount: count,
    blueMinAmount: amount,
    blueMaxAmount: amount,
  })
  .refine(
    (input) => {
      const { min, max } = blueGrantLimits(input);
      return min <= max;
    },
    { error: KEY.BLUE_GRANT_LIMITS_INVALID, path: ["blueMinAmount"] },
  );
export type BankYearDetails = z.infer<typeof bankYearDetailsSchema>;

export const bankYearDetailsUpdateSchema = bankYearDetailsSchema.safeExtend({ version: versionSchema });
export type BankYearDetailsUpdate = z.infer<typeof bankYearDetailsUpdateSchema>;

/** Godina iz JSON tijela. */
export const bodyYearSchema = z.number().int().min(BANK_YEAR_MIN).max(BANK_YEAR_MAX);

/** `year` je godina koju osoba vidi na formi; server dodaje samo prvu sljedeću. */
export const bankYearCreateSchema = bankYearDetailsSchema.safeExtend({
  year: bodyYearSchema,
});
export type BankYearCreate = z.infer<typeof bankYearCreateSchema>;

/** Plan budžeta po izvoru i namjeni; nijedan iznos nije obavezan. */
export const bankYearBudgetSchema = z.object({
  programOog: amount,
  projectsOog: amount,
  businessesOog: amount,
  programFm: amount,
  projectsFm: amount,
  businessesFm: amount,
});
export type BankYearBudget = z.infer<typeof bankYearBudgetSchema>;

export const bankYearBudgetUpdateSchema = bankYearBudgetSchema.extend({ version: versionSchema });
export type BankYearBudgetUpdate = z.infer<typeof bankYearBudgetUpdateSchema>;

export const bankYearParamsSchema = z.object({ id: idSchema, year: idSchema });

/** Unesen tekst kao broj za zbir dok se kuca; prazno i neispravno je 0. */
export function amountOrZero(value: unknown): number {
  const parsed = amount.safeParse(value);
  return parsed.success ? (parsed.data ?? 0) : 0;
}
