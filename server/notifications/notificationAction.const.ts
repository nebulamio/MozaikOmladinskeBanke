/** Ključevi su isti kao u starom notifikacijskom centru, koji dolazi u fazi 2. */
export const NOTIFICATION_ACTION = {
  ACCOUNT_VERIFICATION: "account_verification",
  PASSWORD_RESET_REQUESTED: "password_reset_requested",
} as const;
export type NotificationAction = (typeof NOTIFICATION_ACTION)[keyof typeof NOTIFICATION_ACTION];
