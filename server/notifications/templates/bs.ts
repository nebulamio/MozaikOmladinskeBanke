import { APP_NAME } from "@shared/constants/app.const";
import { NOTIFICATION_ACTION } from "../notificationAction.const";
import type { NotificationTemplates } from "./index";

const greeting = (firstName: string | null) => (firstName === null ? "Zdravo!" : `Zdravo ${firstName}!`);

export const bs: NotificationTemplates = {
  [NOTIFICATION_ACTION.ACCOUNT_VERIFICATION]: ({ firstName, ttlMinutes }) => ({
    subject: `Potvrdi email - ${APP_NAME}`,
    greeting: greeting(firstName),
    intro: "Za završetak registracije upiši ovaj kod:",
    validity: `Kod važi ${ttlMinutes} minuta.`,
    ignore: "Ako registraciju nije tražila osoba s ovim emailom, ovu poruku možeš zanemariti.",
  }),
  [NOTIFICATION_ACTION.PASSWORD_RESET_REQUESTED]: ({ firstName, ttlMinutes }) => ({
    subject: `Kod za novu lozinku - ${APP_NAME}`,
    greeting: greeting(firstName),
    intro: "Za postavljanje nove lozinke upiši ovaj kod:",
    validity: `Kod važi ${ttlMinutes} minuta.`,
    ignore: "Ako novu lozinku nije tražila osoba s ovim emailom, ovu poruku možeš zanemariti. Lozinka ostaje ista.",
  }),
};
