export const ACTIVITY_ACTION = {
  REGISTERED: "registered",
  LOGGED_IN: "logged_in",
  LOGGED_OUT: "logged_out",
} as const;
export type ActivityAction = (typeof ACTIVITY_ACTION)[keyof typeof ACTIVITY_ACTION];

export const ACTIVITY_LOG_RETENTION_DAYS = 90;
