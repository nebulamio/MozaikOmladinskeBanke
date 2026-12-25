export const BANK_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  IN_PREPARATION: "in_preparation",
} as const;
export type BankStatus = (typeof BANK_STATUS)[keyof typeof BANK_STATUS];

/** Statusi koji se nude na javnoj listi, kao u starom sistemu. */
export const PUBLIC_BANK_STATUS = [BANK_STATUS.ACTIVE, BANK_STATUS.INACTIVE] as const;
export type PublicBankStatus = (typeof PUBLIC_BANK_STATUS)[number];

/** Kako se zove lokalna zajednica banke; „opština“ i „općina“ su dva naziva koja se ne smiju miješati. */
export const MUNICIPALITY_TYPE = {
  CITY: "city",
  OPSTINA: "opstina",
  OPCINA: "opcina",
} as const;
export type MunicipalityType = (typeof MUNICIPALITY_TYPE)[keyof typeof MUNICIPALITY_TYPE];

/** U bazi stoji samo mjesto, a pretraga prima i puni naziv, npr. „Omladinska banka Doboj“. */
export const BANK_NAME_PREFIX = "Omladinska banka";

export const BANK_PLACE_MAX_LENGTH = 100;
/** OB ID, npr. „GRČ“. */
export const BANK_CODE_MAX_LENGTH = 10;
export const BANK_ADDRESS_MAX_LENGTH = 1000;
export const BANK_FOUNDED_YEAR_MIN = 1990;
export const BANK_FOUNDED_YEAR_MAX = 2100;

export const BANK_YEAR_MIN = 2020;
export const BANK_YEAR_MAX = 2100;
/** Npr. „P+“ i „P++“; nema veze s paketima prava. */
export const FUNDING_PACKAGE_MAX_LENGTH = 10;
export const BANK_YEAR_DESCRIPTION_MAX_LENGTH = 5000;
export const PROTOCOL_MAX_LENGTH = 255;
export const MUNICIPALITY_PERSON_NAME_MAX_LENGTH = 255;
/** Slobodan zapis: općine navode i lokal ili više brojeva. */
export const MUNICIPALITY_PHONE_MAX_LENGTH = 50;

/** Koliko godina iza tekuće banka smije imati. */
export const BANK_YEARS_AHEAD = 5;
/** Najveći iznos koji se može unijeti, isti kao u starom sistemu. */
export const BANK_AMOUNT_MAX = 99_999_999.99;

export const GRANT_TYPE = {
  /** Projekti. */
  ORANGE: "orange",
  /** Biznisi. */
  BLUE: "blue",
} as const;
export type GrantType = (typeof GRANT_TYPE)[keyof typeof GRANT_TYPE];

/** Iznosi plavog granta koji važe kad banka za tu godinu nije upisala svoje. */
export const BLUE_GRANT_DEFAULT_MIN_AMOUNT = 1000;
export const BLUE_GRANT_DEFAULT_MAX_AMOUNT = 6000;

export const BUDGET_CATEGORY = {
  PROGRAM: "program",
  PROJECTS: "projects",
  BUSINESSES: "businesses",
} as const;
export type BudgetCategory = (typeof BUDGET_CATEGORY)[keyof typeof BUDGET_CATEGORY];

/** Ko daje novac: grad ili općina (OOG) i Fondacija Mozaik. */
export const BUDGET_SOURCE = {
  OOG: "oog",
  FM: "fm",
} as const;
export type BudgetSource = (typeof BUDGET_SOURCE)[keyof typeof BUDGET_SOURCE];

/** Iz koje namjene budžeta banke se finansira koja vrsta granta. */
export const GRANT_BUDGET_CATEGORY = {
  [GRANT_TYPE.ORANGE]: BUDGET_CATEGORY.PROJECTS,
  [GRANT_TYPE.BLUE]: BUDGET_CATEGORY.BUSINESSES,
} as const satisfies Record<GrantType, BudgetCategory>;

/** Logotipi koje banka ima za godinu; na javnim stranicama logo općine ima prednost, kao u starom sistemu. */
export const BANK_LOGO_KIND = {
  BANK: "bank",
  /** Grb ili logo grada, opštine ili općine. */
  MUNICIPALITY: "municipality",
} as const;
export type BankLogoKind = (typeof BANK_LOGO_KIND)[keyof typeof BANK_LOGO_KIND];

/** Javna lista banaka; adresa jedne banke je ispod nje. */
export const BANKS_PATH = "/omladinske-banke";
export const BANK_PATH_PATTERN = `${BANKS_PATH}/:slug`;
export const bankPath = (slug: string) => `${BANKS_PATH}/${slug}`;

/** Najviše banaka koje jedna osoba može dobiti za godinu; BiH ima manje općina i gradova. */
export const USER_BANKS_MAX = 200;
