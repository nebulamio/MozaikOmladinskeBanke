import { APP_NAME } from "@shared/constants/app.const";
import { NOTIFICATION_ACTION } from "../notificationAction.const";
import type { NotificationTemplates } from "./index";

const greeting = (firstName: string | null) => (firstName === null ? "Hello!" : `Hello ${firstName}!`);

export const en: NotificationTemplates = {
  [NOTIFICATION_ACTION.ACCOUNT_VERIFICATION]: ({ firstName, ttlMinutes }) => ({
    subject: `Confirm your email - ${APP_NAME}`,
    greeting: greeting(firstName),
    intro: "To finish your registration, enter this code:",
    validity: `The code is valid for ${ttlMinutes} minutes.`,
    ignore: "If you did not request this registration, you can ignore this message.",
  }),
  [NOTIFICATION_ACTION.PASSWORD_RESET_REQUESTED]: ({ firstName, ttlMinutes }) => ({
    subject: `Your new password code - ${APP_NAME}`,
    greeting: greeting(firstName),
    intro: "To set a new password, enter this code:",
    validity: `The code is valid for ${ttlMinutes} minutes.`,
    ignore: "If you did not request a new password, you can ignore this message. Your password stays the same.",
  }),
};
