import { SETTINGS_SECTION } from "../../../app/clientRoutes.const";
import type { account as bs } from "../bs/account";

export const account: typeof bs = {
  profile: {
    edit: "Edit profile",
  },
  sections: "Settings sections",
  tabTitle: "{{section}} - {{page}}",
  section: {
    [SETTINGS_SECTION.PROFILE]: "Profile",
    [SETTINGS_SECTION.SECURITY]: "Security",
    [SETTINGS_SECTION.PRIVACY]: "Privacy and data",
    [SETTINGS_SECTION.ACCOUNT]: "Account",
  },
  profileForm: {
    emailLocked: "The email cannot be changed because you sign in with it.",
    submit: "Save",
    saved: "Your details are saved.",
  },
  notifications: {
    title: "Notification settings",
    inApp: "In-app notifications",
    inAppHint: "Notifications inside the app (bell)",
    email: "Email notifications",
    emailHint: "Notifications sent to your email address",
    saved: "Notification settings are saved.",
  },
  password: {
    current: "Current password",
    submit: "Change password",
    changed: "The password is changed. Other devices are signed out.",
  },
  privacy: {
    title: "Your rights and data protection",
    text: "Your privacy is protected. You can withdraw consent, or request an export or deletion of your data, at any time. Contact details are in the Privacy Policy.",
    privacyPolicy: "Privacy Policy",
    termsOfUse: "Terms of Use",
  },
  deactivate: {
    title: "Deactivate account",
    text: "You are signed out on all devices and cannot sign in until the system admin activates the account. Your data stays saved.",
    action: "Deactivate account",
    password: "Confirm with your password",
    done: "The account is deactivated and signed out on all devices.",
  },
};
