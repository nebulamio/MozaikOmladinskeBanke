import { z } from "zod";
import { ACTIVITY_ACTION } from "../constants/activityLog.const";
import { ErrorKey } from "../constants/errorKeys.const";
import {
  ACCESS_NOTE_MAX_LENGTH,
  FAILED_ATTEMPT_TYPES,
  IP_BLOCK_DURATION,
  IP_BLOCK_DURATION_KEEP,
  IP_BLOCK_SOURCE,
  IP_BLOCK_TERM,
  SUSPICIOUS_ADDRESS_STATUS,
} from "../constants/ipAccess.const";
import { SECURITY_EVENT_STATUS, SECURITY_EVENT_TYPE, SECURITY_EVENT_VIEW } from "../constants/securityEvent.const";
import { COUNTRY_CODES } from "../i18n/countryNames";
import { EMAIL_DOMAIN_MAX_LENGTH } from "../constants/user.const";
import { isTooWideRange, parseIpRange } from "../security/ipRange";
import { dateParam, listQuerySchema, optionalParam } from "./list.schema";
import { cleanText, optionalText, requiredText } from "./text";

const KEY = ErrorKey.VALIDATION;

// Logovi

const activityFiltersSchema = listQuerySchema.pick({ q: true }).extend({ createdFrom: dateParam, createdTo: dateParam });
export const activityListQuerySchema = listQuerySchema.extend({
  ...activityFiltersSchema.shape,
  action: optionalParam(z.enum(ACTIVITY_ACTION)),
});
export type ActivityListQuery = z.infer<typeof activityListQuerySchema>;

/** Broj za svaku akciju se vraća uvijek, pa filter po akciji ovdje ne postoji. */
export const activityStatsQuerySchema = activityFiltersSchema;
export type ActivityStatsQuery = z.infer<typeof activityStatsQuerySchema>;

// Događaji

export const securityEventListQuerySchema = listQuerySchema.extend({
  view: z.enum(SECURITY_EVENT_VIEW),
  type: optionalParam(z.enum(SECURITY_EVENT_TYPE)),
  status: optionalParam(z.enum(SECURITY_EVENT_STATUS)),
  createdFrom: dateParam,
  createdTo: dateParam,
});
export type SecurityEventListQuery = z.infer<typeof securityEventListQuerySchema>;

// Pristup

/** Izlaz je uvijek isti zapis opsega (CIDR), pa baza prepoznaje i drugačije napisan isti opseg. */
const rangeField = z.string({ error: KEY.IP_RANGE_INVALID }).transform((text, context) => {
  const range = parseIpRange(text);
  if (range && !isTooWideRange(range)) return range.cidr;
  context.addIssue({ code: "custom", message: range ? KEY.IP_RANGE_TOO_WIDE : KEY.IP_RANGE_INVALID });
  return z.NEVER;
});

const ipBlockShape = {
  range: rangeField,
  reason: requiredText(KEY.BLOCK_REASON_REQUIRED, KEY.TEXT_TOO_LONG, ACCESS_NOTE_MAX_LENGTH),
};
const DURATIONS = Object.values(IP_BLOCK_DURATION);
const durationError = { error: KEY.BLOCK_DURATION_REQUIRED };

export const createIpBlockSchema = z.object({ ...ipBlockShape, duration: z.enum(DURATIONS, durationError) });
export type CreateIpBlockInput = z.infer<typeof createIpBlockSchema>;

export const updateIpBlockSchema = z.object({
  ...ipBlockShape,
  duration: z.enum([...DURATIONS, IP_BLOCK_DURATION_KEEP], durationError),
});
export type UpdateIpBlockInput = z.infer<typeof updateIpBlockSchema>;

export const ipExceptionSchema = z.object({
  range: rangeField,
  description: requiredText(KEY.EXCEPTION_DESCRIPTION_REQUIRED, KEY.TEXT_TOO_LONG, ACCESS_NOTE_MAX_LENGTH),
});
export type IpExceptionInput = z.infer<typeof ipExceptionSchema>;

export const ipBlockListQuerySchema = listQuerySchema.extend({
  source: optionalParam(z.enum(IP_BLOCK_SOURCE)),
  term: optionalParam(z.enum(IP_BLOCK_TERM)),
  createdFrom: dateParam,
  createdTo: dateParam,
});
export type IpBlockListQuery = z.infer<typeof ipBlockListQuerySchema>;

export const suspiciousAddressListQuerySchema = listQuerySchema.extend({
  status: optionalParam(z.enum(SUSPICIOUS_ADDRESS_STATUS)),
  type: optionalParam(z.enum(FAILED_ATTEMPT_TYPES)),
  lastFrom: dateParam,
  lastTo: dateParam,
});
export type SuspiciousAddressListQuery = z.infer<typeof suspiciousAddressListQuerySchema>;

/** Pretraga i period dodavanja: izuzeci, dozvoljene zemlje i blokirani domeni. */
export const addedListQuerySchema = listQuerySchema.extend({ createdFrom: dateParam, createdTo: dateParam });
export type AddedListQuery = z.infer<typeof addedListQuerySchema>;

// Zemlje i domeni

export const allowedCountrySchema = z.object({ code: z.enum(COUNTRY_CODES, { error: KEY.COUNTRY_REQUIRED }) });
export type AllowedCountryInput = z.infer<typeof allowedCountrySchema>;

export const rejectedCountryListQuerySchema = listQuerySchema.extend({ lastFrom: dateParam, lastTo: dateParam });
export type RejectedCountryListQuery = z.infer<typeof rejectedCountryListQuerySchema>;

/** Najmanje dva dijela razdvojena tačkom. */
const EMAIL_DOMAIN_PATTERN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

/** Prima i `@primjer.com` i cijeli email. */
function cleanEmailDomain(value: string): string {
  const text = cleanText(value).toLowerCase();
  return text.slice(text.lastIndexOf("@") + 1);
}

export const blockedEmailDomainSchema = z.object({
  domain: z
    .string({ error: KEY.EMAIL_DOMAIN_INVALID })
    .overwrite(cleanEmailDomain)
    .max(EMAIL_DOMAIN_MAX_LENGTH, { error: KEY.EMAIL_DOMAIN_INVALID })
    .regex(EMAIL_DOMAIN_PATTERN, { error: KEY.EMAIL_DOMAIN_INVALID }),
  reason: optionalText(ACCESS_NOTE_MAX_LENGTH),
});
export type BlockedEmailDomainInput = z.infer<typeof blockedEmailDomainSchema>;
