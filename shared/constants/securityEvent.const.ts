import type { IpBlockDuration, IP_BLOCK_DURATION_KEEP } from "./ipAccess.const";

export const SECURITY_EVENT_TYPE = {
  LOGIN_FAILED: "login_failed",
  REGISTRATION_BLOCKED: "registration_blocked",
  SUSPENDED_LOGIN_ATTEMPT: "suspended_login_attempt",
  /** Zahtjev odbijen jer je adresa blokirana. */
  ADDRESS_REJECTED: "address_rejected",
  /** Zahtjev odbijen jer zemlja nije na listi dozvoljenih. */
  COUNTRY_REJECTED: "country_rejected",
  ADDRESS_AUTO_BLOCKED: "address_auto_blocked",
  BLOCK_CREATED: "block_created",
  BLOCK_UPDATED: "block_updated",
  BLOCK_REMOVED: "block_removed",
  EXCEPTION_CREATED: "exception_created",
  EXCEPTION_UPDATED: "exception_updated",
  EXCEPTION_REMOVED: "exception_removed",
  COUNTRY_ALLOWED: "country_allowed",
  COUNTRY_REMOVED: "country_removed",
  DOMAIN_BLOCKED: "domain_blocked",
  DOMAIN_UNBLOCKED: "domain_unblocked",
} as const;
export type SecurityEventType = (typeof SECURITY_EVENT_TYPE)[keyof typeof SECURITY_EVENT_TYPE];

export const SECURITY_EVENT_VIEW = {
  /** Treba ih pogledati i označiti kao pregledane. */
  ALERTS: "alerts",
  /** Ima ih mnogo i ne pregledaju se pojedinačno. */
  ATTEMPTS: "attempts",
  /** Ko je i kada promijenio pravila pristupa. */
  CHANGES: "changes",
} as const;
export type SecurityEventView = (typeof SECURITY_EVENT_VIEW)[keyof typeof SECURITY_EVENT_VIEW];

const VIEW_BY_TYPE: Record<SecurityEventType, SecurityEventView> = {
  [SECURITY_EVENT_TYPE.SUSPENDED_LOGIN_ATTEMPT]: SECURITY_EVENT_VIEW.ALERTS,
  [SECURITY_EVENT_TYPE.ADDRESS_AUTO_BLOCKED]: SECURITY_EVENT_VIEW.ALERTS,
  [SECURITY_EVENT_TYPE.LOGIN_FAILED]: SECURITY_EVENT_VIEW.ATTEMPTS,
  [SECURITY_EVENT_TYPE.REGISTRATION_BLOCKED]: SECURITY_EVENT_VIEW.ATTEMPTS,
  [SECURITY_EVENT_TYPE.ADDRESS_REJECTED]: SECURITY_EVENT_VIEW.ATTEMPTS,
  [SECURITY_EVENT_TYPE.COUNTRY_REJECTED]: SECURITY_EVENT_VIEW.ATTEMPTS,
  [SECURITY_EVENT_TYPE.BLOCK_CREATED]: SECURITY_EVENT_VIEW.CHANGES,
  [SECURITY_EVENT_TYPE.BLOCK_UPDATED]: SECURITY_EVENT_VIEW.CHANGES,
  [SECURITY_EVENT_TYPE.BLOCK_REMOVED]: SECURITY_EVENT_VIEW.CHANGES,
  [SECURITY_EVENT_TYPE.EXCEPTION_CREATED]: SECURITY_EVENT_VIEW.CHANGES,
  [SECURITY_EVENT_TYPE.EXCEPTION_UPDATED]: SECURITY_EVENT_VIEW.CHANGES,
  [SECURITY_EVENT_TYPE.EXCEPTION_REMOVED]: SECURITY_EVENT_VIEW.CHANGES,
  [SECURITY_EVENT_TYPE.COUNTRY_ALLOWED]: SECURITY_EVENT_VIEW.CHANGES,
  [SECURITY_EVENT_TYPE.COUNTRY_REMOVED]: SECURITY_EVENT_VIEW.CHANGES,
  [SECURITY_EVENT_TYPE.DOMAIN_BLOCKED]: SECURITY_EVENT_VIEW.CHANGES,
  [SECURITY_EVENT_TYPE.DOMAIN_UNBLOCKED]: SECURITY_EVENT_VIEW.CHANGES,
};

const SECURITY_EVENT_TYPES = Object.values(SECURITY_EVENT_TYPE);

/** Vrste događaja u jednom prikazu, redom kojim su navedene gore. */
export function eventTypesOf(view: SecurityEventView): SecurityEventType[] {
  return SECURITY_EVENT_TYPES.filter((type) => VIEW_BY_TYPE[type] === view);
}

export const SECURITY_EVENT_STATUS = { NEW: "new", REVIEWED: "reviewed" } as const;
export type SecurityEventStatus = (typeof SECURITY_EVENT_STATUS)[keyof typeof SECURITY_EVENT_STATUS];

/** Sigurnosni događaji se čuvaju godinu dana (praksa za sigurnosne logove, npr. PCI DSS 10.5.1). */
export const SECURITY_EVENT_RETENTION_DAYS = 365;

/** Period za brojeve i zbirne liste na ekranima Sigurnosti. */
export const SECURITY_STATS_DAYS = 30;

/** Podaci događaja; koji su popunjeni, zavisi od vrste. */
export interface SecurityEventMetadata {
  email?: string;
  domain?: string;
  countryCode?: string;
  /** Adresa ili opseg (CIDR) na koji se pravilo odnosi. */
  range?: string;
  /** Opseg prije izmjene. */
  previousRange?: string;
  duration?: IpBlockDuration | typeof IP_BLOCK_DURATION_KEEP;
  attempts?: number;
  method?: string;
  path?: string;
}
