import { z } from "zod";
import { BANK_YEAR_MAX, BANK_YEAR_MIN, GRANT_TYPE } from "../constants/bank.const";
import {
  CALL_AGE_MAX,
  CALL_AGE_MIN,
  CALL_BANKS_MAX,
  CALL_DESCRIPTION_MAX_LENGTH,
  CALL_REPORT_DEADLINE_DAYS_MAX,
  CALL_REPORT_DEADLINE_DAYS_MIN,
  CALL_SLUG_MAX_LENGTH,
  CALL_SLUG_PATTERN,
  CALL_STATUS,
  CALL_SUPPORT_URL_MAX_LENGTH,
  CALL_TEAM_MEMBERS_MAX,
  CALL_TEAM_MEMBERS_MIN,
  CALL_TITLE_MAX_LENGTH,
} from "../constants/call.const";
import { ErrorKey, type ErrorKeyValue } from "../constants/errorKeys.const";
import { fromAppTime } from "../time/appTime";
import { versionSchema } from "./bank.schema";
import { isWebLink } from "./contentLink";
import { optionalDay } from "./dateFields";
import { bodyIdSchema } from "./list.schema";
import { COUNT_PATTERN, parseNumber } from "./number";
import { pageImageSchema } from "./pageBlock.schema";
import { cleanMultilineText, optionalText, requiredText } from "./text";

const KEY = ErrorKey.VALIDATION;

/** Cijeli broj iz forme; prazno polje je `null`, pa ga obavezno polje odbija istom porukom. */
function wholeNumber(min: number, max: number, error: ErrorKeyValue) {
  const parse = (value: unknown) => parseNumber(value, COUNT_PATTERN);
  const number = z.int32({ error }).min(min, { error }).max(max, { error });
  return { required: z.preprocess(parse, number), optional: z.preprocess(parse, number.nullable()) };
}

const teamMembers = wholeNumber(CALL_TEAM_MEMBERS_MIN, CALL_TEAM_MEMBERS_MAX, KEY.CALL_TEAM_MEMBERS_INVALID);
const age = wholeNumber(CALL_AGE_MIN, CALL_AGE_MAX, KEY.CALL_AGE_INVALID);

const emptyAsNull = (value: unknown) => (value === "" ? null : value);

/** Datum i vrijeme u zoni aplikacije, kako ih daje polje za unos (`YYYY-MM-DDTHH:mm`). */
const appTime = z.preprocess(
  emptyAsNull,
  z
    .string({ error: KEY.DATE_TIME_INVALID })
    .refine((value) => fromAppTime(value) !== null, { error: KEY.DATE_TIME_INVALID })
    .nullable(),
);

/** Polja koja ima svaki poziv. */
const commonFields = {
  title: requiredText(KEY.CALL_TITLE_REQUIRED, KEY.TEXT_TOO_LONG, CALL_TITLE_MAX_LENGTH),
  slug: requiredText(KEY.CALL_SLUG_REQUIRED, KEY.TEXT_TOO_LONG, CALL_SLUG_MAX_LENGTH).refine(
    (value) => CALL_SLUG_PATTERN.test(value),
    { error: KEY.CALL_SLUG_INVALID },
  ),
  description: requiredText(
    KEY.CALL_DESCRIPTION_REQUIRED,
    KEY.TEXT_TOO_LONG,
    CALL_DESCRIPTION_MAX_LENGTH,
    cleanMultilineText,
  ),
  year: z.coerce
    .number({ error: KEY.CALL_YEAR_REQUIRED })
    .int({ error: KEY.CALL_YEAR_REQUIRED })
    .min(BANK_YEAR_MIN, { error: KEY.CALL_YEAR_REQUIRED })
    .max(BANK_YEAR_MAX, { error: KEY.CALL_YEAR_REQUIRED }),
  status: z.enum(CALL_STATUS, { error: KEY.CALL_STATUS_REQUIRED }),
  isStatusAutomatic: z.boolean(),
  image: pageImageSchema.nullable(),
  applicationStartAt: appTime,
  applicationEndAt: appTime,
  activityStartDate: optionalDay,
  activityEndDate: optionalDay,
  reportDeadlineDays: wholeNumber(
    CALL_REPORT_DEADLINE_DAYS_MIN,
    CALL_REPORT_DEADLINE_DAYS_MAX,
    KEY.CALL_REPORT_DEADLINE_INVALID,
  ).optional,
  minAge: age.required,
  /** Samo puna web adresa: link se otvara izvan aplikacije. */
  supportUrl: optionalText(CALL_SUPPORT_URL_MAX_LENGTH).refine((value) => value === null || isWebLink(value), {
    error: KEY.CALL_SUPPORT_URL_INVALID,
  }),
  bankIds: z
    .array(bodyIdSchema)
    .min(1, { error: KEY.CALL_BANKS_REQUIRED })
    .max(CALL_BANKS_MAX, { error: KEY.TOO_MANY_BANKS })
    .transform((ids) => [...new Set(ids)]),
};

const orangeFields = z.object({
  ...commonFields,
  grantType: z.literal(GRANT_TYPE.ORANGE),
  crowdfundingStartAt: appTime,
  crowdfundingEndAt: appTime,
  isBankCrowdfundingAllowed: z.boolean(),
  minTeamMembers: teamMembers.required,
  maxTeamMembers: teamMembers.required,
  maxAge: age.required,
});

/** Polje koje poziv te vrste nema: šta god stigne iz forme, ne provjerava se i ne čuva. */
const unused = z.unknown().transform(() => null);

/** Plavi poziv nema tim, gornju granicu godina ni crowdfunding. */
const blueFields = z.object({
  ...commonFields,
  grantType: z.literal(GRANT_TYPE.BLUE),
  crowdfundingStartAt: unused,
  crowdfundingEndAt: unused,
  isBankCrowdfundingAllowed: z.unknown().transform(() => false),
  minTeamMembers: unused,
  maxTeamMembers: unused,
  maxAge: unused,
});

type CallFields = z.infer<typeof orangeFields> | z.infer<typeof blueFields>;

/** Kraj ne smije biti prije početka; tekst datuma u ovim oblicima se poredi kao datum. */
const PERIODS = [
  ["applicationStartAt", "applicationEndAt"],
  ["crowdfundingStartAt", "crowdfundingEndAt"],
  ["activityStartDate", "activityEndDate"],
] as const satisfies readonly (readonly [keyof CallFields, keyof CallFields])[];

function checkCall(call: CallFields, context: z.RefinementCtx): void {
  if (call.minTeamMembers !== null && call.minTeamMembers > call.maxTeamMembers) {
    context.addIssue({ code: "custom", path: ["minTeamMembers"], message: KEY.CALL_TEAM_LIMITS_INVALID });
  }
  if (call.maxAge !== null && call.minAge > call.maxAge) {
    context.addIssue({ code: "custom", path: ["minAge"], message: KEY.CALL_AGE_LIMITS_INVALID });
  }
  for (const [start, end] of PERIODS) {
    const [from, to] = [call[start], call[end]];
    if (from !== null && to !== null && from > to) {
      context.addIssue({ code: "custom", path: [end], message: KEY.PERIOD_INVALID });
    }
  }
}

const unknownGrantType = { error: KEY.CALL_GRANT_TYPE_REQUIRED };

export const callSchema = z.discriminatedUnion("grantType", [orangeFields, blueFields], unknownGrantType).superRefine(checkCall);
export type CallInput = z.infer<typeof callSchema>;
export type CallFormValues = z.input<typeof callSchema>;

const version = { version: versionSchema };
export const callUpdateSchema = z
  .discriminatedUnion("grantType", [orangeFields.extend(version), blueFields.extend(version)], unknownGrantType)
  .superRefine(checkCall);
export type CallUpdate = z.infer<typeof callUpdateSchema>;
