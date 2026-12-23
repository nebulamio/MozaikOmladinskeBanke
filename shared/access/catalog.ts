/**
 * Katalog ekrana i akcija: jedini izvor za server, klijent i bazu.
 * Ključ akcije se nikad ne preimenuje (stoji u bazi); natpisi su u katalozima prevoda.
 */
export const ACTION = {
  USERS_VIEW: "korisnici.pregled",
  USERS_SUSPEND: "korisnici.suspenduj",
  PACKAGES_VIEW: "paketi.pregled",
  PACKAGES_EDIT: "paketi.uredi",
  USER_ACCESS_VIEW: "osobe-ekrani.pregled",
  USER_ACCESS_ASSIGN: "osobe-ekrani.dodijeli",
} as const;
export type ActionKey = (typeof ACTION)[keyof typeof ACTION];

export const SCREEN = {
  USERS: "korisnici",
  PACKAGES: "paketi",
  USER_ACCESS: "osobe-ekrani",
} as const;
export type ScreenKey = (typeof SCREEN)[keyof typeof SCREEN];

export const ACCESS_MODULE = {
  ADMINISTRATION: "administracija",
} as const;
export type AccessModuleKey = (typeof ACCESS_MODULE)[keyof typeof ACCESS_MODULE];

export interface CatalogScreen {
  screen: ScreenKey;
  /** Bez pregleda ekran se ne vidi, pa ga svaka druga akcija istog ekrana povlači sa sobom. */
  viewAction: ActionKey;
  otherActions: readonly ActionKey[];
  /** Ekran i akcije ima samo paket „System admin“; ne mogu se staviti u drugi paket ni dodijeliti osobi. */
  isSystemAdminOnly: boolean;
}

export interface CatalogModule {
  module: AccessModuleKey;
  screens: readonly CatalogScreen[];
}

export const ACCESS_CATALOG: readonly CatalogModule[] = [
  {
    module: ACCESS_MODULE.ADMINISTRATION,
    screens: [
      {
        screen: SCREEN.USERS,
        viewAction: ACTION.USERS_VIEW,
        otherActions: [ACTION.USERS_SUSPEND],
        isSystemAdminOnly: false,
      },
      {
        screen: SCREEN.PACKAGES,
        viewAction: ACTION.PACKAGES_VIEW,
        otherActions: [ACTION.PACKAGES_EDIT],
        isSystemAdminOnly: true,
      },
      {
        screen: SCREEN.USER_ACCESS,
        viewAction: ACTION.USER_ACCESS_VIEW,
        otherActions: [ACTION.USER_ACCESS_ASSIGN],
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

const CATALOG_SCREENS = ACCESS_CATALOG.flatMap(({ screens }) => screens);

function actionsOf(screens: readonly CatalogScreen[]): ActionKey[] {
  return screens.flatMap(({ viewAction, otherActions }) => [viewAction, ...otherActions]);
}

/** Redoslijed kao u katalogu. */
export const ACTION_KEYS: readonly ActionKey[] = actionsOf(CATALOG_SCREENS);

export const GRANTABLE_ACTION_KEYS: readonly ActionKey[] = actionsOf(
  GRANTABLE_CATALOG.flatMap(({ screens }) => screens),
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
