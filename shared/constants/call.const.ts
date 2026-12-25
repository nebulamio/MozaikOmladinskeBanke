/** Status koji osoba bira; važi dok se ne računa iz datuma prijava (`callStatusSql`). */
export const CALL_STATUS = {
  SCHEDULED: "scheduled",
  OPEN: "open",
  CLOSED: "closed",
} as const;
export type CallStatus = (typeof CALL_STATUS)[keyof typeof CALL_STATUS];

export const CALL_TITLE_MAX_LENGTH = 255;
export const CALL_DESCRIPTION_MAX_LENGTH = 5000;
export const CALL_SLUG_MAX_LENGTH = 255;
/** Dio javne adrese poziva: mala slova bez kvačica, brojevi i pojedinačne crtice. */
export const CALL_SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const CALL_SUPPORT_URL_MAX_LENGTH = 500;

export const CALL_TEAM_MEMBERS_MIN = 1;
export const CALL_TEAM_MEMBERS_MAX = 100;
/** Najmanji broj godina koji forma starog sistema dopušta. */
export const CALL_AGE_MIN = 16;
export const CALL_AGE_MAX = 120;
export const CALL_REPORT_DEADLINE_DAYS_MIN = 1;
export const CALL_REPORT_DEADLINE_DAYS_MAX = 365;
/** BiH ima manje općina i gradova. */
export const CALL_BANKS_MAX = 200;

/** Vrijednosti s kojima se otvara forma novog poziva, iste kao u starom sistemu. */
export const CALL_DEFAULT = {
  MIN_TEAM_MEMBERS: 3,
  MAX_TEAM_MEMBERS: 5,
  MIN_AGE: 17,
  MAX_AGE: 35,
  REPORT_DEADLINE_DAYS: 15,
} as const;

/** Zatvoreni pozivi na javnoj listi stižu po stranicama ove veličine. */
export const PUBLIC_CALLS_PAGE_SIZE = 6;

/** Javna lista poziva; adresa jednog poziva je ispod nje. */
export const CALLS_PATH = "/pozivi";
export const CALL_PATH_PATTERN = `${CALLS_PATH}/:slug`;
export const callPath = (slug: string) => `${CALLS_PATH}/${slug}`;
