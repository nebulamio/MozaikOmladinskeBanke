/**
 * Katalog ekrana i akcija: jedini izvor za server, klijent i bazu.
 * Ključ akcije se nikad ne preimenuje (stoji u bazi); natpisi su u katalozima prevoda.
 */
export const ACTION = {
  BANKS_VIEW: "banke.pregled",
  BANKS_CREATE: "banke.kreiraj",
  BANKS_EDIT: "banke.uredi",
  BANKS_ADD_YEAR: "banke.dodaj-godinu",
  BANKS_EDIT_YEAR: "banke.uredi-godinu",
  BANK_PEOPLE_VIEW: "banke-ljudi.pregled",
  /** Važi i za karticu Tim na ekranu Banke. */
  BANK_PEOPLE_ASSIGN: "banke-ljudi.dodijeli",
  CALLS_VIEW: "pozivi.pregled",
  /** Novi poziv i izmjena postojećeg. */
  CALLS_EDIT: "pozivi.uredi",
  CALLS_DELETE: "pozivi.obrisi",
  USERS_VIEW: "korisnici.pregled",
  USERS_SUSPEND: "korisnici.suspenduj",
  USERS_CREATE: "korisnici.kreiraj",
  USERS_EDIT: "korisnici.uredi",
  USERS_RESET_PASSWORD: "korisnici.reset-lozinke",
  USERS_DELETE: "korisnici.obrisi",
  PACKAGES_VIEW: "paketi.pregled",
  PACKAGES_EDIT: "paketi.uredi",
  USER_BANKS_VIEW: "osobe-banke.pregled",
  USER_BANKS_ASSIGN: "osobe-banke.dodijeli",
  USER_ACCESS_VIEW: "osobe-ekrani.pregled",
  USER_ACCESS_ASSIGN: "osobe-ekrani.dodijeli",
  NOTIFICATION_TEMPLATES_VIEW: "sabloni-obavijesti.pregled",
  NOTIFICATION_TEMPLATES_EDIT: "sabloni-obavijesti.uredi",
  NOTIFICATION_LOG_VIEW: "dnevnik-slanja.pregled",
  PUBLIC_PAGES_EDIT: "javne-stranice.uredi",
  LEGAL_PAGES_EDIT: "pravne-stranice.uredi",
  ARTICLES_VIEW: "clanci.pregled",
  /** Novi članak, izmjena postojećeg i uređivanje njegove stranice. */
  ARTICLES_EDIT: "clanci.uredi",
  ARTICLES_DELETE: "clanci.obrisi",
  ARTICLE_CATEGORIES_VIEW: "clanci-kategorije.pregled",
  ARTICLE_CATEGORIES_EDIT: "clanci-kategorije.uredi",
  ARTICLE_CATEGORIES_DELETE: "clanci-kategorije.obrisi",
  QUIZZES_VIEW: "kvizovi.pregled",
  QUIZZES_EDIT: "kvizovi.uredi",
  /** Objava, arhiviranje i vraćanje u nacrt. */
  QUIZZES_PUBLISH: "kvizovi.objavi",
  QUIZZES_DELETE: "kvizovi.obrisi",
  /** Predaje s ličnim podacima; ko pravi kviz ne mora ih vidjeti. */
  QUIZ_RESULTS_VIEW: "rezultati-kvizova.pregled",
  QUIZ_RESULTS_EXPORT: "rezultati-kvizova.izvezi",
  SUPPORT_VIEW: "podrska.pregled",
  SUPPORT_CHANGE_STATUS: "podrska.promijeni-status",
  SUPPORT_CHANGE_PRIORITY: "podrska.promijeni-prioritet",
  /** Dodjela bilo kojoj osobi s ekrana i uklanjanje dodjele. */
  SUPPORT_ASSIGN: "podrska.dodijeli",
  /** Dodjela samo sebi. */
  SUPPORT_TAKE: "podrska.preuzmi",
  SUPPORT_EDIT_NOTES: "podrska.uredi-napomene",
  SECURITY_LOGS_VIEW: "sigurnost-logovi.pregled",
  SECURITY_EVENTS_VIEW: "sigurnost-dogadjaji.pregled",
  SECURITY_EVENTS_REVIEW: "sigurnost-dogadjaji.oznaci-pregledano",
  SECURITY_RESTRICTIONS_VIEW: "sigurnost-zemlje-domeni.pregled",
  SECURITY_RESTRICTIONS_EDIT: "sigurnost-zemlje-domeni.uredi",
  SECURITY_IP_ACCESS_VIEW: "sigurnost-pristup.pregled",
  SECURITY_IP_ACCESS_EDIT: "sigurnost-pristup.uredi",
} as const;
export type ActionKey = (typeof ACTION)[keyof typeof ACTION];

export const SCREEN = {
  BANKS: "banke",
  BANK_PEOPLE: "banke-ljudi",
  CALLS: "pozivi",
  USERS: "korisnici",
  PACKAGES: "paketi",
  USER_BANKS: "osobe-banke",
  USER_ACCESS: "osobe-ekrani",
  NOTIFICATION_TEMPLATES: "sabloni-obavijesti",
  NOTIFICATION_LOG: "dnevnik-slanja",
  PUBLIC_PAGES: "javne-stranice",
  LEGAL_PAGES: "pravne-stranice",
  ARTICLES: "clanci",
  ARTICLE_CATEGORIES: "clanci-kategorije",
  QUIZZES: "kvizovi",
  QUIZ_RESULTS: "rezultati-kvizova",
  SUPPORT: "podrska",
  SECURITY_LOGS: "sigurnost-logovi",
  SECURITY_EVENTS: "sigurnost-dogadjaji",
  SECURITY_RESTRICTIONS: "sigurnost-zemlje-domeni",
  SECURITY_IP_ACCESS: "sigurnost-pristup",
} as const;
export type ScreenKey = (typeof SCREEN)[keyof typeof SCREEN];

export const ACCESS_MODULE = {
  YOUTH_BANKS: "omladinske-banke",
  CONTENT: "sadrzaj",
  NOTIFICATIONS: "notifikacijski-centar",
  ADMINISTRATION: "administracija",
} as const;
export type AccessModuleKey = (typeof ACCESS_MODULE)[keyof typeof ACCESS_MODULE];

/** Podmeni unutar modula. */
export const SCREEN_GROUP = {
  ROLES_AND_RIGHTS: "uloge-prava",
  SECURITY: "sigurnost",
} as const;
export type ScreenGroupKey = (typeof SCREEN_GROUP)[keyof typeof SCREEN_GROUP];

export interface CatalogScreen {
  screen: ScreenKey;
  /** `null`: ekran stoji direktno u modulu. */
  group: ScreenGroupKey | null;
  /**
   * Akcija s kojom se ekran vidi, pa je svaka druga akcija istog ekrana povlači sa sobom.
   * Obično je to pregled; javne stranice svako vidi i bez dodjele, pa tamo postoji samo uređivanje.
   */
  viewAction: ActionKey;
  otherActions: readonly ActionKey[];
  /** Ekran i akcije ima samo system admin; ne mogu se staviti u paket ni dodijeliti osobi. */
  isSystemAdminOnly: boolean;
  /**
   * Akcije ekrana važe po banci i godini (ekrani odbora: prijave, bodovanje, finansije banke).
   * Samo njih prima paket uloge u timu, jer bi akcija bez opsega kroz ulogu važila za sve banke.
   */
  isBankScoped?: boolean;
}

export interface CatalogModule {
  module: AccessModuleKey;
  screens: readonly CatalogScreen[];
}

export const ACCESS_CATALOG: readonly CatalogModule[] = [
  {
    module: ACCESS_MODULE.YOUTH_BANKS,
    screens: [
      {
        screen: SCREEN.BANKS,
        group: null,
        viewAction: ACTION.BANKS_VIEW,
        otherActions: [ACTION.BANKS_CREATE, ACTION.BANKS_EDIT, ACTION.BANKS_ADD_YEAR, ACTION.BANKS_EDIT_YEAR],
        isSystemAdminOnly: false,
      },
      {
        screen: SCREEN.BANK_PEOPLE,
        group: null,
        viewAction: ACTION.BANK_PEOPLE_VIEW,
        otherActions: [ACTION.BANK_PEOPLE_ASSIGN],
        isSystemAdminOnly: false,
      },
      {
        screen: SCREEN.CALLS,
        group: null,
        viewAction: ACTION.CALLS_VIEW,
        otherActions: [ACTION.CALLS_EDIT, ACTION.CALLS_DELETE],
        isSystemAdminOnly: false,
      },
    ],
  },
  {
    module: ACCESS_MODULE.CONTENT,
    screens: [
      {
        screen: SCREEN.PUBLIC_PAGES,
        group: null,
        viewAction: ACTION.PUBLIC_PAGES_EDIT,
        otherActions: [],
        isSystemAdminOnly: false,
      },
      {
        screen: SCREEN.LEGAL_PAGES,
        group: null,
        viewAction: ACTION.LEGAL_PAGES_EDIT,
        otherActions: [],
        isSystemAdminOnly: false,
      },
      {
        screen: SCREEN.ARTICLES,
        group: null,
        viewAction: ACTION.ARTICLES_VIEW,
        otherActions: [ACTION.ARTICLES_EDIT, ACTION.ARTICLES_DELETE],
        isSystemAdminOnly: false,
      },
      {
        screen: SCREEN.ARTICLE_CATEGORIES,
        group: null,
        viewAction: ACTION.ARTICLE_CATEGORIES_VIEW,
        otherActions: [ACTION.ARTICLE_CATEGORIES_EDIT, ACTION.ARTICLE_CATEGORIES_DELETE],
        isSystemAdminOnly: false,
      },
      {
        screen: SCREEN.QUIZZES,
        group: null,
        viewAction: ACTION.QUIZZES_VIEW,
        otherActions: [ACTION.QUIZZES_EDIT, ACTION.QUIZZES_PUBLISH, ACTION.QUIZZES_DELETE],
        isSystemAdminOnly: false,
      },
      {
        screen: SCREEN.QUIZ_RESULTS,
        group: null,
        viewAction: ACTION.QUIZ_RESULTS_VIEW,
        otherActions: [ACTION.QUIZ_RESULTS_EXPORT],
        isSystemAdminOnly: false,
      },
    ],
  },
  {
    module: ACCESS_MODULE.NOTIFICATIONS,
    screens: [
      {
        screen: SCREEN.NOTIFICATION_TEMPLATES,
        group: null,
        viewAction: ACTION.NOTIFICATION_TEMPLATES_VIEW,
        otherActions: [ACTION.NOTIFICATION_TEMPLATES_EDIT],
        isSystemAdminOnly: false,
      },
      {
        screen: SCREEN.NOTIFICATION_LOG,
        group: null,
        viewAction: ACTION.NOTIFICATION_LOG_VIEW,
        otherActions: [],
        isSystemAdminOnly: false,
      },
    ],
  },
  {
    module: ACCESS_MODULE.ADMINISTRATION,
    screens: [
      {
        screen: SCREEN.USERS,
        group: null,
        viewAction: ACTION.USERS_VIEW,
        otherActions: [
          ACTION.USERS_CREATE,
          ACTION.USERS_EDIT,
          ACTION.USERS_SUSPEND,
          ACTION.USERS_RESET_PASSWORD,
          ACTION.USERS_DELETE,
        ],
        isSystemAdminOnly: true,
      },
      {
        screen: SCREEN.SUPPORT,
        group: null,
        viewAction: ACTION.SUPPORT_VIEW,
        otherActions: [
          ACTION.SUPPORT_CHANGE_STATUS,
          ACTION.SUPPORT_CHANGE_PRIORITY,
          ACTION.SUPPORT_ASSIGN,
          ACTION.SUPPORT_TAKE,
          ACTION.SUPPORT_EDIT_NOTES,
        ],
        isSystemAdminOnly: false,
      },
      {
        screen: SCREEN.USER_BANKS,
        group: SCREEN_GROUP.ROLES_AND_RIGHTS,
        viewAction: ACTION.USER_BANKS_VIEW,
        otherActions: [ACTION.USER_BANKS_ASSIGN],
        isSystemAdminOnly: true,
      },
      {
        screen: SCREEN.USER_ACCESS,
        group: SCREEN_GROUP.ROLES_AND_RIGHTS,
        viewAction: ACTION.USER_ACCESS_VIEW,
        otherActions: [ACTION.USER_ACCESS_ASSIGN],
        isSystemAdminOnly: true,
      },
      {
        screen: SCREEN.PACKAGES,
        group: SCREEN_GROUP.ROLES_AND_RIGHTS,
        viewAction: ACTION.PACKAGES_VIEW,
        otherActions: [ACTION.PACKAGES_EDIT],
        isSystemAdminOnly: true,
      },
      {
        screen: SCREEN.SECURITY_LOGS,
        group: SCREEN_GROUP.SECURITY,
        viewAction: ACTION.SECURITY_LOGS_VIEW,
        otherActions: [],
        isSystemAdminOnly: true,
      },
      {
        screen: SCREEN.SECURITY_EVENTS,
        group: SCREEN_GROUP.SECURITY,
        viewAction: ACTION.SECURITY_EVENTS_VIEW,
        otherActions: [ACTION.SECURITY_EVENTS_REVIEW],
        isSystemAdminOnly: true,
      },
      {
        screen: SCREEN.SECURITY_RESTRICTIONS,
        group: SCREEN_GROUP.SECURITY,
        viewAction: ACTION.SECURITY_RESTRICTIONS_VIEW,
        otherActions: [ACTION.SECURITY_RESTRICTIONS_EDIT],
        isSystemAdminOnly: true,
      },
      {
        screen: SCREEN.SECURITY_IP_ACCESS,
        group: SCREEN_GROUP.SECURITY,
        viewAction: ACTION.SECURITY_IP_ACCESS_VIEW,
        otherActions: [ACTION.SECURITY_IP_ACCESS_EDIT],
        isSystemAdminOnly: true,
      },
    ],
  },
];

/** Dio kataloga koji se stavlja u pakete i dodjeljuje osobama. */
export const GRANTABLE_CATALOG: readonly CatalogModule[] = ACCESS_CATALOG.map(({ module, screens }) => ({
  module,
  screens: screens.filter(({ isSystemAdminOnly }) => !isSystemAdminOnly),
})).filter(({ screens }) => screens.length > 0);

/** Dio kataloga koji prima paket uloge u timu banke; prazan dok ne dođe prvi ekran s opsegom banke. */
export const TEAM_ROLE_CATALOG: readonly CatalogModule[] = GRANTABLE_CATALOG.map(({ module, screens }) => ({
  module,
  screens: screens.filter(({ isBankScoped }) => isBankScoped),
})).filter(({ screens }) => screens.length > 0);

const CATALOG_SCREENS = ACCESS_CATALOG.flatMap(({ screens }) => screens);

/** Ekran kojem akcija pripada. */
export function screenOf(action: ActionKey): ScreenKey | undefined {
  return CATALOG_SCREENS.find(({ viewAction, otherActions }) => viewAction === action || otherActions.includes(action))
    ?.screen;
}

/** Sve akcije ovih ekrana; pregled je prvi. */
export function actionsOf(screens: readonly CatalogScreen[]): ActionKey[] {
  return screens.flatMap(({ viewAction, otherActions }) => [viewAction, ...otherActions]);
}

/** Sve akcije jednog ekrana; ko ima bilo koju od njih, vidi ekran. */
export function screenActions(screen: ScreenKey): ActionKey[] {
  return actionsOf(CATALOG_SCREENS.filter((entry) => entry.screen === screen));
}

const TEAM_ROLE_ACTION_KEYS: readonly ActionKey[] = actionsOf(TEAM_ROLE_CATALOG.flatMap(({ screens }) => screens));

export const isTeamRoleAction = (action: ActionKey): boolean => TEAM_ROLE_ACTION_KEYS.includes(action);

/** Redoslijed kao u katalogu. */
export const ACTION_KEYS: readonly ActionKey[] = actionsOf(CATALOG_SCREENS);

export const GRANTABLE_ACTION_KEYS: readonly ActionKey[] = actionsOf(
  GRANTABLE_CATALOG.flatMap(({ screens }) => screens),
);

/** Sve što system admin ima, uvijek i bez dodjele. */
export const SYSTEM_ADMIN_ACTION_KEYS: readonly ActionKey[] = actionsOf(
  CATALOG_SCREENS.filter(({ isSystemAdminOnly }) => isSystemAdminOnly),
);

/** Samo akcije iz kataloga, njegovim redom i bez ponavljanja. */
export function inCatalogOrder(actions: readonly ActionKey[]): ActionKey[] {
  return ACTION_KEYS.filter((action) => actions.includes(action));
}

/** Dodaje pregled svakog ekrana čija je druga akcija izabrana; vraća bez ponavljanja, redom iz kataloga. */
export function withViewActions(actions: readonly ActionKey[]): ActionKey[] {
  const selected = new Set(actions);
  for (const { viewAction, otherActions } of CATALOG_SCREENS) {
    if (otherActions.some((action) => selected.has(action))) selected.add(viewAction);
  }
  return inCatalogOrder([...selected]);
}

/** Ekrani koje osoba s ovim akcijama vidi. */
export function visibleScreens(actions: readonly ActionKey[]): ScreenKey[] {
  return CATALOG_SCREENS.filter(({ viewAction }) => actions.includes(viewAction)).map(({ screen }) => screen);
}
