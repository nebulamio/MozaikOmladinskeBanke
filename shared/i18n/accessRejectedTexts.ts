import { LOCALES, type Locale } from "../constants/locale.const";

interface RejectedTexts {
  title: string;
  text: string;
}

/** Stranica koju server šalje umjesto aplikacije: odbijen posjetilac ne dobija ni kod klijenta s katalozima. */
export const ACCESS_REJECTED_TEXTS: Record<Locale, { address: RejectedTexts; country: RejectedTexts }> = {
  [LOCALES.BS]: {
    address: {
      title: "Pristup s tvoje IP adrese je blokiran",
      text: "Razlog je obično previše neuspjelih pokušaja prijave ili registracije. Pokušaj ponovo kasnije, a ako misliš da je ovo greška, obrati se podršci.",
    },
    country: {
      title: "Pristup iz tvoje zemlje nije dozvoljen",
      text: "Ako misliš da je ovo greška, obrati se podršci.",
    },
  },
  [LOCALES.EN]: {
    address: {
      title: "Access from your IP address is blocked",
      text: "This usually happens after too many failed sign-in or registration attempts. Try again later, or contact support if you think this is a mistake.",
    },
    country: {
      title: "Access from your country is not allowed",
      text: "Contact support if you think this is a mistake.",
    },
  },
};
