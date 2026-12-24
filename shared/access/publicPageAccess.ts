import { PUBLIC_PAGE, type PublicPageKey } from "../constants/publicPage.const";
import { ACTION, SCREEN, type ActionKey } from "./catalog";

/** Ekrani sa spiskom stranica i akcija koju svaki traži. */
export const PAGE_SCREEN_ACTION = {
  [SCREEN.PUBLIC_PAGES]: ACTION.PUBLIC_PAGES_EDIT,
  [SCREEN.LEGAL_PAGES]: ACTION.LEGAL_PAGES_EDIT,
} as const satisfies Partial<Record<string, ActionKey>>;
export type PageScreenKey = keyof typeof PAGE_SCREEN_ACTION;

/** Na kojem ekranu se stranica uređuje; time je određeno i ko je smije uređivati. */
const PAGE_SCREEN = {
  [PUBLIC_PAGE.LANDING]: SCREEN.PUBLIC_PAGES,
  [PUBLIC_PAGE.TERMS_OF_USE]: SCREEN.LEGAL_PAGES,
  [PUBLIC_PAGE.PRIVACY_POLICY]: SCREEN.LEGAL_PAGES,
  [PUBLIC_PAGE.PAYMENT_SECURITY]: SCREEN.LEGAL_PAGES,
  [PUBLIC_PAGE.RESULTS]: SCREEN.PUBLIC_PAGES,
} as const satisfies Record<PublicPageKey, PageScreenKey>;

/** Stranice jednog ekrana. */
export type PageOf<TScreen extends PageScreenKey> = {
  [Key in PublicPageKey]: (typeof PAGE_SCREEN)[Key] extends TScreen ? Key : never;
}[PublicPageKey];

export const pageEditAction = (page: PublicPageKey): ActionKey => PAGE_SCREEN_ACTION[PAGE_SCREEN[page]];

export function pagesOf<TScreen extends PageScreenKey>(screen: TScreen): PageOf<TScreen>[] {
  return Object.values(PUBLIC_PAGE).filter((page): page is PageOf<TScreen> => PAGE_SCREEN[page] === screen);
}
