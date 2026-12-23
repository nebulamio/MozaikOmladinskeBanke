import { LOCALES, type Locale } from "../constants/locale.const";
import { PUBLIC_PAGE, type PublicPageKey } from "../constants/publicPage.const";

interface PublicPageTexts {
  /** Landing nema svoj naziv, jer je njen naslov naziv platforme. */
  name: Record<Exclude<PublicPageKey, typeof PUBLIC_PAGE.LANDING>, string>;
  /** Podnaslov landinga i opis platforme u pretraživaču. */
  landingSubtitle: string;
}

/** Tekstovi koji trebaju i serveru (zaglavlje stranice) i katalozima klijenta. */
export const PUBLIC_PAGE_TEXTS: Record<Locale, PublicPageTexts> = {
  [LOCALES.BS]: {
    name: {
      [PUBLIC_PAGE.TERMS_OF_USE]: "Uslovi korištenja",
      [PUBLIC_PAGE.PRIVACY_POLICY]: "Politika privatnosti",
      [PUBLIC_PAGE.PAYMENT_SECURITY]: "Sigurnost plaćanja",
      [PUBLIC_PAGE.RESULTS]: "Naši rezultati",
    },
    landingSubtitle:
      "Bilo da vodiš projekat ili razvijaš vlastiti biznis, tvoj rad i rezultati će biti vidljivi, a vještine verifikovane",
  },
  [LOCALES.EN]: {
    name: {
      [PUBLIC_PAGE.TERMS_OF_USE]: "Terms of use",
      [PUBLIC_PAGE.PRIVACY_POLICY]: "Privacy policy",
      [PUBLIC_PAGE.PAYMENT_SECURITY]: "Payment security",
      [PUBLIC_PAGE.RESULTS]: "Our results",
    },
    landingSubtitle:
      "Whether you lead a project or grow your own business, your work and results will be visible and your skills verified",
  },
};
