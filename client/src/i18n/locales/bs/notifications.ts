import {
  NOTIFICATION_ACTION,
  NOTIFICATION_EMAIL_STATUS,
  NOTIFICATION_VARIABLE,
  type NotificationAction,
  type NotificationEmailStatus,
  type NotificationVariable,
} from "@shared/constants/notification.const";

export const notifications = {
  /** Nazivi šablona, isti kao u starom sistemu. */
  action: {
    [NOTIFICATION_ACTION.ACCOUNT_VERIFICATION]: "Registracija – verifikacija email adrese",
    [NOTIFICATION_ACTION.PASSWORD_RESET_REQUESTED]: "Zaboravljena lozinka – kod za reset",
    [NOTIFICATION_ACTION.PASSWORD_RESET_BY_ADMIN]: "Admin resetuje lozinku korisnika",
  } satisfies Record<NotificationAction, string>,
  variable: {
    [NOTIFICATION_VARIABLE.RECIPIENT_NAME]: "Ime i prezime",
    [NOTIFICATION_VARIABLE.VERIFICATION_CODE]: "Kod za potvrdu",
    [NOTIFICATION_VARIABLE.RESET_CODE]: "Kod za novu lozinku",
    [NOTIFICATION_VARIABLE.RESET_LINK]: "Link za novu lozinku",
    [NOTIFICATION_VARIABLE.PLATFORM_NAME]: "Ime platforme",
  } satisfies Record<NotificationVariable, string>,
  status: {
    [NOTIFICATION_EMAIL_STATUS.SENDING]: "Šalje se",
    [NOTIFICATION_EMAIL_STATUS.SENT]: "Poslano",
    [NOTIFICATION_EMAIL_STATUS.FAILED]: "Neuspjelo",
  } satisfies Record<NotificationEmailStatus, string>,
  field: {
    template: "Šablon",
    subject: "Naslov emaila",
    body: "Tekst emaila",
    lastChange: "Zadnja izmjena",
    operations: "Radnje",
    person: "Osoba",
    email: "Poslano na",
    status: "Ishod",
    createdAt: "Datum slanja",
    sentAt: "Predano na slanje",
    lastError: "Greška pri slanju",
    providerMessageId: "Oznaka u Brevu",
  },
  filter: {
    searchSubject: "Traži po naslovu",
    searchPerson: "Traži po imenu ili emailu",
    allTemplates: "Svi šabloni",
    allStatuses: "Svi ishodi",
  },
  template: {
    initial: "Početni tekst",
    view: "Pregled: {{name}}",
    edit: "Uredi: {{name}}",
    saved: "Šablon „{{name}}“ je sačuvan.",
    restore: "Vrati početni tekst",
    insert: "Umetni:",
  },
  preview: {
    title: "Pregled emaila",
    frame: "Izgled emaila",
  },
  log: {
    view: "Pregled emaila: {{name}}, {{date}}",
  },
};
