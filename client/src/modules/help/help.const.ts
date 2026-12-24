/** Dio stranice je u adresi iza `#`, pa se na njega može dati link (npr. `/pomoc#kontakt`). */
export const HELP_VIEW = {
  GETTING_STARTED: "pocetak-rada",
  TROUBLESHOOTING: "rjesavanje-problema",
  CONTACT: "kontakt",
} as const;
export type HelpView = (typeof HELP_VIEW)[keyof typeof HELP_VIEW];

export const HELP_VIEWS: readonly HelpView[] = Object.values(HELP_VIEW);
export const DEFAULT_HELP_VIEW = HELP_VIEW.GETTING_STARTED;

export const HELP_ARTICLE = {
  ACCOUNT_SETUP: "accountSetup",
  LOGIN_ISSUES: "loginIssues",
} as const;
export type HelpArticleKey = (typeof HELP_ARTICLE)[keyof typeof HELP_ARTICLE];

/** Pitanja po temama. Pitanje ulazi tek kad aplikacija radi ono što odgovor opisuje. */
export const HELP_TOPIC_ARTICLES: Record<Exclude<HelpView, typeof HELP_VIEW.CONTACT>, readonly HelpArticleKey[]> = {
  [HELP_VIEW.GETTING_STARTED]: [HELP_ARTICLE.ACCOUNT_SETUP],
  [HELP_VIEW.TROUBLESHOOTING]: [HELP_ARTICLE.LOGIN_ISSUES],
};

/** Odgovor: koraci redom ili stavke s istaknutim početkom, pa napomena. */
export interface HelpArticleText {
  title: string;
  steps?: readonly string[];
  points?: readonly { label: string; text: string }[];
  note: string;
}
