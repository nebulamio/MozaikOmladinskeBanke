/** Ključevi su isti kao u starom notifikacijskom centru i nikad se ne preimenuju (stoje u bazi). */
export const NOTIFICATION_ACTION = {
  ACCOUNT_VERIFICATION: "account_verification",
  PASSWORD_RESET_REQUESTED: "password_reset_requested",
  PASSWORD_RESET_BY_ADMIN: "password_reset_by_admin",
} as const;
export type NotificationAction = (typeof NOTIFICATION_ACTION)[keyof typeof NOTIFICATION_ACTION];

/** Podaci koje sistem upisuje u tekst šablona kao `{{ključ}}`. */
export const NOTIFICATION_VARIABLE = {
  RECIPIENT_NAME: "recipientName",
  VERIFICATION_CODE: "verificationCode",
  RESET_CODE: "resetCode",
  RESET_LINK: "resetLink",
  /** Ime iz `APP_SENDER_NAME`; upisuje ga samo slanje, pa ga pozivalac ne daje. */
  PLATFORM_NAME: "platformName",
} as const;
export type NotificationVariable = (typeof NOTIFICATION_VARIABLE)[keyof typeof NOTIFICATION_VARIABLE];

/** Jedna varijabla u tekstu šablona; grupa je njen ključ. */
export const NOTIFICATION_VARIABLE_PATTERN = /\{\{\s*(\w+)\s*\}\}/g;

/** Varijable koje šablon akcije može koristiti; ko šalje obavijest, mora dati sve osim imena platforme. */
export const NOTIFICATION_ACTION_VARIABLES = {
  [NOTIFICATION_ACTION.ACCOUNT_VERIFICATION]: [
    NOTIFICATION_VARIABLE.RECIPIENT_NAME,
    NOTIFICATION_VARIABLE.VERIFICATION_CODE,
    NOTIFICATION_VARIABLE.PLATFORM_NAME,
  ],
  [NOTIFICATION_ACTION.PASSWORD_RESET_REQUESTED]: [
    NOTIFICATION_VARIABLE.RECIPIENT_NAME,
    NOTIFICATION_VARIABLE.RESET_CODE,
    NOTIFICATION_VARIABLE.PLATFORM_NAME,
  ],
  [NOTIFICATION_ACTION.PASSWORD_RESET_BY_ADMIN]: [
    NOTIFICATION_VARIABLE.RECIPIENT_NAME,
    NOTIFICATION_VARIABLE.RESET_LINK,
    NOTIFICATION_VARIABLE.PLATFORM_NAME,
  ],
} as const satisfies Record<NotificationAction, readonly NotificationVariable[]>;
export type SuppliedVariable = Exclude<NotificationVariable, typeof NOTIFICATION_VARIABLE.PLATFORM_NAME>;
export type ActionVariable<Action extends NotificationAction> = Extract<
  (typeof NOTIFICATION_ACTION_VARIABLES)[Action][number],
  SuppliedVariable
>;

/** S ovim vrijednostima se može preuzeti račun, pa se u dnevnik upisuju samo maskirane. */
export const SECRET_NOTIFICATION_VARIABLES: readonly SuppliedVariable[] = [
  NOTIFICATION_VARIABLE.VERIFICATION_CODE,
  NOTIFICATION_VARIABLE.RESET_CODE,
  NOTIFICATION_VARIABLE.RESET_LINK,
];
export const NOTIFICATION_SECRET_MASK = "••••••";

export const NOTIFICATION_EMAIL_STATUS = {
  SENDING: "sending",
  SENT: "sent",
  FAILED: "failed",
} as const;
export type NotificationEmailStatus = (typeof NOTIFICATION_EMAIL_STATUS)[keyof typeof NOTIFICATION_EMAIL_STATUS];

export const NOTIFICATION_SUBJECT_MAX_LENGTH = 255;
/** Dnevnik slanja se čuva 6 mjeseci, kao u starom sistemu. */
export const NOTIFICATION_EMAIL_RETENTION_DAYS = 183;
export const NOTIFICATION_BODY_MAX_LENGTH = 100_000;

/** Oznake i atributi koje dozvoljava i stari editor, da stari tekst prođe neizmijenjen. */
export const TEMPLATE_HTML_TAGS = [
  "p", "br", "div", "span", "strong", "b", "em", "i", "u", "s", "strike", "a", "ul", "ol", "li", "font",
] as const;
export const TEMPLATE_HTML_ATTRIBUTES = ["href", "target", "rel", "style", "color", "size", "align"] as const;
