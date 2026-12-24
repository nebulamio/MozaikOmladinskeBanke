import { SCREEN } from "@shared/access/catalog";
import { pagesOf, type PageOf } from "@shared/access/publicPageAccess";

/** Pravne stranice: sastavljene samo od blokova, svaka na svojoj javnoj adresi. */
export const LEGAL_PAGE_KEYS = pagesOf(SCREEN.LEGAL_PAGES);
export type LegalPageKey = PageOf<typeof SCREEN.LEGAL_PAGES>;

/** Blok stranice „Sigurnost plaćanja“ ispod kojeg stoje logotipi banke i kartica, kao u starom sistemu. */
export const BANK_LOGOS_AFTER_BLOCK_ID = "online-payment";

/** Blok Politike privatnosti ispod kojeg stoji „Postavke kolačića“: tekst dijela „11. Kolačići i praćenje“ (`legalToBlocks`). */
export const COOKIE_SETTINGS_AFTER_BLOCK_ID = "section-11-text";
