import { NOTIFICATION_ACTION, NOTIFICATION_EMAIL_STATUS, NOTIFICATION_VARIABLE } from "@shared/constants/notification.const";
import type { notifications as bsNotifications } from "../bs/notifications";

export const notifications: typeof bsNotifications = {
  action: {
    [NOTIFICATION_ACTION.ACCOUNT_VERIFICATION]: "Registration – email address verification",
    [NOTIFICATION_ACTION.PASSWORD_RESET_REQUESTED]: "Forgotten password – reset code",
    [NOTIFICATION_ACTION.PASSWORD_RESET_BY_ADMIN]: "Admin resets a user's password",
  },
  variable: {
    [NOTIFICATION_VARIABLE.RECIPIENT_NAME]: "Full name",
    [NOTIFICATION_VARIABLE.VERIFICATION_CODE]: "Verification code",
    [NOTIFICATION_VARIABLE.RESET_CODE]: "New password code",
    [NOTIFICATION_VARIABLE.RESET_LINK]: "New password link",
    [NOTIFICATION_VARIABLE.PLATFORM_NAME]: "Platform name",
  },
  status: {
    [NOTIFICATION_EMAIL_STATUS.SENDING]: "Sending",
    [NOTIFICATION_EMAIL_STATUS.SENT]: "Sent",
    [NOTIFICATION_EMAIL_STATUS.FAILED]: "Failed",
  },
  field: {
    template: "Template",
    subject: "Email subject",
    body: "Email text",
    lastChange: "Last change",
    operations: "Actions",
    person: "Person",
    email: "Sent to",
    status: "Outcome",
    createdAt: "Sending date",
    sentAt: "Handed over for sending",
    lastError: "Sending error",
    providerMessageId: "Brevo reference",
  },
  filter: {
    searchSubject: "Search by subject",
    searchPerson: "Search by name or email",
    allTemplates: "All templates",
    allStatuses: "All outcomes",
  },
  template: {
    initial: "Initial text",
    view: "View: {{name}}",
    edit: "Edit: {{name}}",
    saved: "Template “{{name}}” has been saved.",
    restore: "Restore initial text",
    insert: "Insert:",
  },
  preview: {
    title: "Email preview",
    frame: "Email appearance",
  },
  log: {
    view: "View email: {{name}}, {{date}}",
  },
};
