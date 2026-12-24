import { SECURITY_EVENT_TYPE, type SecurityEventType } from "./securityEvent.const";

export const IP_BLOCK_SOURCE = {
  MANUAL: "manual",
  /** Sistem ju je postavio poslije previše neuspjelih pokušaja. */
  AUTO: "auto",
} as const;
export type IpBlockSource = (typeof IP_BLOCK_SOURCE)[keyof typeof IP_BLOCK_SOURCE];

export const IP_BLOCK_DURATION = {
  HOUR: "1h",
  DAY: "24h",
  WEEK: "7d",
  MONTH: "30d",
  PERMANENT: "permanent",
} as const;
export type IpBlockDuration = (typeof IP_BLOCK_DURATION)[keyof typeof IP_BLOCK_DURATION];

/** `null`: blokada ne ističe. */
export const IP_BLOCK_DURATION_HOURS: Record<IpBlockDuration, number | null> = {
  [IP_BLOCK_DURATION.HOUR]: 1,
  [IP_BLOCK_DURATION.DAY]: 24,
  [IP_BLOCK_DURATION.WEEK]: 7 * 24,
  [IP_BLOCK_DURATION.MONTH]: 30 * 24,
  [IP_BLOCK_DURATION.PERMANENT]: null,
};

/** Samo kod izmjene: rok ostaje kakav jeste. */
export const IP_BLOCK_DURATION_KEEP = "keep";

/** Filter po roku blokade. */
export const IP_BLOCK_TERM = { TEMPORARY: "temporary", PERMANENT: "permanent" } as const;
export type IpBlockTerm = (typeof IP_BLOCK_TERM)[keyof typeof IP_BLOCK_TERM];

/** Najviše znakova u razlogu blokade, opisu izuzetka i razlogu za domen. */
export const ACCESS_NOTE_MAX_LENGTH = 200;

/** Automatska blokada: toliko neuspjelih pokušaja s jedne adrese u tom periodu. */
export const IP_AUTO_BLOCK = { THRESHOLD: 20, WINDOW_MINUTES: 15, DURATION_HOURS: 1 } as const;

/** Period za broj automatskih blokada iznad liste. */
export const AUTO_BLOCK_STATS_HOURS = 24;

/** Događaji koji se broje kao neuspjeli pokušaj. */
export const FAILED_ATTEMPT_TYPES = [
  SECURITY_EVENT_TYPE.LOGIN_FAILED,
  SECURITY_EVENT_TYPE.REGISTRATION_BLOCKED,
] as const satisfies readonly SecurityEventType[];
export type FailedAttemptType = (typeof FAILED_ATTEMPT_TYPES)[number];

/** Stanje adrese na listi sumnjivih. */
export const SUSPICIOUS_ADDRESS_STATUS = { OPEN: "open", BLOCKED: "blocked", EXCEPTED: "excepted" } as const;
export type SuspiciousAddressStatus = (typeof SUSPICIOUS_ADDRESS_STATUS)[keyof typeof SUSPICIOUS_ADDRESS_STATUS];
