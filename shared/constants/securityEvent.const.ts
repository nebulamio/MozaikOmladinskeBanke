export const SECURITY_EVENT_TYPE = {
  LOGIN_FAILED: "login_failed",
  REGISTRATION_BLOCKED: "registration_blocked",
  SUSPENDED_LOGIN_ATTEMPT: "suspended_login_attempt",
} as const;
export type SecurityEventType = (typeof SECURITY_EVENT_TYPE)[keyof typeof SECURITY_EVENT_TYPE];

/** Sigurnosni događaji se čuvaju godinu dana (praksa za sigurnosne logove, npr. PCI DSS 10.5.1). */
export const SECURITY_EVENT_RETENTION_DAYS = 365;
