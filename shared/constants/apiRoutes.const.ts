import type { PublicPageKey } from "./publicPage.const";

/** Sve API rute žive pod ovim prefiksom; ostale putanje pripadaju klijentu. */
export const API_PREFIX = "/api";

const AUTH_PREFIX = `${API_PREFIX}/auth`;
const ACCOUNT_PREFIX = `${API_PREFIX}/account`;
const SECURITY_PREFIX = `${API_PREFIX}/security`;

export const API_ROUTES = {
  AUTH: {
    REGISTER: `${AUTH_PREFIX}/register`,
    LOGIN: `${AUTH_PREFIX}/login`,
    LOGOUT: `${AUTH_PREFIX}/logout`,
    ME: `${AUTH_PREFIX}/me`,
    /** Dopuna ličnih podataka računa koji ih nema. */
    PROFILE: `${AUTH_PREFIX}/profile`,
    VERIFY_EMAIL: `${AUTH_PREFIX}/verify-email`,
    RESEND_VERIFICATION: `${AUTH_PREFIX}/verify-email/resend`,
    FORGOT_PASSWORD: `${AUTH_PREFIX}/password/forgot`,
    RESET_PASSWORD: `${AUTH_PREFIX}/password/reset`,
    /** Nova lozinka preko linka koji je poslao system admin. */
    RESET_PASSWORD_BY_LINK: `${AUTH_PREFIX}/password/reset-link`,
    /** Da li link još važi; ne troši ga. POST, da token ne ostane u dnevnicima pristupa. */
    CHECK_RESET_LINK: `${AUTH_PREFIX}/password/reset-link/check`,
  },
  /** Račun prijavljene osobe; osoba se uzima iz sesije. */
  ACCOUNT: {
    /** GET čita, PUT upisuje ime, prezime i lične podatke. */
    PROFILE: `${ACCOUNT_PREFIX}/profile`,
    /** GET čita, PUT upisuje koje obavijesti osoba prima. */
    NOTIFICATION_PREFERENCES: `${ACCOUNT_PREFIX}/notification-preferences`,
    CHANGE_PASSWORD: `${ACCOUNT_PREFIX}/password/change`,
    DEACTIVATE: `${ACCOUNT_PREFIX}/deactivate`,
  },
  MY_ACCESS: `${API_PREFIX}/moj-pristup`,
  USERS: {
    /** GET lista, POST novi račun. */
    LIST: `${API_PREFIX}/users`,
    /** GET detalji, PUT izmjena podataka, DELETE brisanje s anonimizacijom. */
    DETAILS: `${API_PREFIX}/users/:id`,
    SUSPEND: `${API_PREFIX}/users/:id/suspend`,
    ACTIVATE: `${API_PREFIX}/users/:id/activate`,
    /** Šalje osobi link za novu lozinku. */
    PASSWORD_RESET: `${API_PREFIX}/users/:id/password-reset`,
    ACCESS_HISTORY: `${API_PREFIX}/users/:id/access-history`,
    /** Pristup jedne osobe; GET čita, PUT upisuje cijelo novo stanje. */
    ACCESS: `${API_PREFIX}/users/:id/access`,
    /** Banke jedne osobe u jednoj godini; GET čita, PUT upisuje cijelo novo stanje. */
    BANKS: `${API_PREFIX}/users/:id/banks`,
  },
  USER_ACCESS: {
    LIST: `${API_PREFIX}/user-access`,
  },
  USER_BANKS: {
    LIST: `${API_PREFIX}/user-banks`,
  },
  PACKAGES: {
    LIST: `${API_PREFIX}/packages`,
    /** Kratka lista za padajuće izbore. */
    OPTIONS: `${API_PREFIX}/package-options`,
    DETAILS: `${API_PREFIX}/packages/:id`,
  },
  BANKS: {
    LIST: `${API_PREFIX}/banks`,
    DETAILS: `${API_PREFIX}/banks/:id`,
    YEARS: `${API_PREFIX}/banks/:id/years`,
    YEAR: `${API_PREFIX}/banks/:id/years/:year`,
    YEAR_DETAILS: `${API_PREFIX}/banks/:id/years/:year/details`,
    YEAR_BUDGET: `${API_PREFIX}/banks/:id/years/:year/budget`,
    /** GET čita tim, POST dodaje osobu. */
    YEAR_TEAM: `${API_PREFIX}/banks/:id/years/:year/team`,
    YEAR_TEAM_MEMBER: `${API_PREFIX}/banks/:id/years/:year/team/:userId`,
    /** Banke koje imaju izabranu godinu, za padajuće izbore. */
    OPTIONS: `${API_PREFIX}/bank-options`,
  },
  CALLS: {
    /** GET lista, POST novi poziv. */
    LIST: `${API_PREFIX}/calls`,
    /** GET poziv u obliku forme, PUT izmjena, DELETE brisanje. */
    DETAILS: `${API_PREFIX}/calls/:id`,
    /** Godine koje ima bar jedna banka, od najnovije. */
    YEARS: `${API_PREFIX}/call-years`,
    /** Banke koje se nude u formi poziva. */
    BANK_OPTIONS: `${API_PREFIX}/call-bank-options`,
    /** Sadržaj stranice poziva za uređivanje: GET čita i sakrivene blokove, PUT upisuje cijeli novi sadržaj. */
    PAGE: `${API_PREFIX}/calls/:id/page`,
  },
  /** Ono što vidi posjetilac. */
  PUBLIC_CALLS: {
    LIST: `${API_PREFIX}/public-calls`,
    /** Broj poziva po statusu; ne zavisi od filtera. */
    STATS: `${API_PREFIX}/public-call-stats`,
    DETAILS: `${API_PREFIX}/public-calls/:slug`,
  },
  BANK_PEOPLE: {
    LIST: `${API_PREFIX}/bank-people`,
    /** Pretraga osoba za dodavanje u tim, i onih koje još nemaju banku. */
    CANDIDATES: `${API_PREFIX}/team-candidates`,
    DETAILS: `${API_PREFIX}/bank-people/:id`,
    /** Više osoba i više banaka odjednom. */
    BULK_ADD: `${API_PREFIX}/bank-people/bulk-add`,
    BULK_REMOVE: `${API_PREFIX}/bank-people/bulk-remove`,
  },
  NOTIFICATION_TEMPLATES: {
    LIST: `${API_PREFIX}/notification-templates`,
    DETAILS: `${API_PREFIX}/notification-templates/:id`,
    /** Email s tekstom iz zahtjeva i podacima iz primjera; ništa ne upisuje. */
    PREVIEW: `${API_PREFIX}/notification-templates/:id/preview`,
  },
  /** Dnevnik slanja. */
  NOTIFICATION_EMAILS: {
    LIST: `${API_PREFIX}/notification-emails`,
    DETAILS: `${API_PREFIX}/notification-emails/:id`,
  },
  IMAGES: {
    UPLOAD: `${API_PREFIX}/images`,
    /** Javna slika. */
    FILE: `${API_PREFIX}/images/:id`,
  },
  PUBLIC_PAGES: {
    LIST: `${API_PREFIX}/public-pages`,
    LEGAL_LIST: `${API_PREFIX}/legal-pages`,
    /** GET je javan; PUT upisuje cijeli novi sadržaj. */
    CONTENT: `${API_PREFIX}/public-pages/:key/content`,
    /** Sadržaj od kojeg uređivanje kreće, i sa sakrivenim blokovima. */
    DRAFT: `${API_PREFIX}/public-pages/:key/draft`,
  },
  ARTICLES: {
    /** GET lista, POST novi članak. */
    LIST: `${API_PREFIX}/articles`,
    /** GET članak u obliku forme, PUT izmjena, DELETE brisanje. */
    DETAILS: `${API_PREFIX}/articles/:id`,
    /** Upis cijelog novog sadržaja stranice članka. */
    PAGE: `${API_PREFIX}/articles/:id/page`,
    /** Članak bilo kojeg statusa sa sadržajem od kojeg uređivanje kreće, i sa sakrivenim blokovima. */
    DRAFT: `${API_PREFIX}/article-drafts/:slug`,
    /** Kategorije za padajuće izbore. */
    CATEGORY_OPTIONS: `${API_PREFIX}/article-category-options`,
  },
  ARTICLE_CATEGORIES: {
    LIST: `${API_PREFIX}/article-categories`,
    DETAILS: `${API_PREFIX}/article-categories/:id`,
  },
  /** Ono što vidi posjetilac: samo objavljeno. */
  PUBLIC_ARTICLES: {
    LIST: `${API_PREFIX}/public-articles`,
    DETAILS: `${API_PREFIX}/public-articles/:slug`,
    CATEGORIES: `${API_PREFIX}/public-article-categories`,
  },
  PUBLIC_BANKS: {
    LIST: `${API_PREFIX}/public-banks`,
    DETAILS: `${API_PREFIX}/public-banks/:slug`,
    YEAR: `${API_PREFIX}/public-banks/:slug/years/:year`,
  },
  QUIZZES: {
    /** GET lista, POST novi kviz. */
    LIST: `${API_PREFIX}/quizzes`,
    /** GET cijeli kviz u obliku forme, PUT izmjena, DELETE brisanje. */
    DETAILS: `${API_PREFIX}/quizzes/:id`,
    STATUS: `${API_PREFIX}/quizzes/:id/status`,
    DUPLICATE: `${API_PREFIX}/quizzes/:id/duplicate`,
    /** Banke koje se nude u kvizu za izbor asistenata i asistentica. */
    BANKS: `${API_PREFIX}/quizzes/:id/banks`,
    BANK_OPTIONS: `${API_PREFIX}/quiz-bank-options`,
    /** Objavljeni kvizovi, za izbor u bloku na javnoj stranici. */
    OPTIONS: `${API_PREFIX}/quiz-options`,
  },
  /** Popunjeni kvizovi. */
  QUIZ_SUBMISSIONS: {
    LIST: `${API_PREFIX}/quiz-submissions`,
    DETAILS: `${API_PREFIX}/quiz-submissions/:id`,
    /** Kvizovi za izbor na ekranu rezultata. */
    QUIZZES: `${API_PREFIX}/quiz-submission-quizzes`,
    /** Broj izbora po odgovoru. */
    STATS: `${API_PREFIX}/quiz-submission-stats`,
    EXPORT: `${API_PREFIX}/quiz-submission-export`,
    PDF: `${API_PREFIX}/quiz-submissions/:id/pdf`,
  },
  PUBLIC_QUIZZES: {
    DETAILS: `${API_PREFIX}/public-quizzes/:slug`,
    /** POST, da email ne ostane u dnevnicima pristupa. */
    EMAIL_CHECK: `${API_PREFIX}/public-quizzes/:slug/email-check`,
    SUBMISSIONS: `${API_PREFIX}/public-quizzes/:slug/submissions`,
  },
  SUPPORT: {
    /** POST: poruka iz obrasca „Kontaktiraj nas“, šalje je i posjetilac. GET: lista za ekran Podrška. */
    TICKETS: `${API_PREFIX}/support-tickets`,
    /** Brojevi iznad liste; ne zavise od filtera. */
    STATS: `${API_PREFIX}/support-ticket-stats`,
    /** Osobe kojima se tiket može dodijeliti. */
    ASSIGNEES: `${API_PREFIX}/support-ticket-assignees`,
    DETAILS: `${API_PREFIX}/support-tickets/:id`,
    ATTACHMENT: `${API_PREFIX}/support-tickets/:id/attachments/:attachmentId`,
    STATUS: `${API_PREFIX}/support-tickets/:id/status`,
    PRIORITY: `${API_PREFIX}/support-tickets/:id/priority`,
    ASSIGNEE: `${API_PREFIX}/support-tickets/:id/assignee`,
    /** Dodjela sebi. */
    TAKE: `${API_PREFIX}/support-tickets/:id/take`,
    NOTES: `${API_PREFIX}/support-tickets/:id/notes`,
  },
  /** Ekrani Sigurnosti; samo system admin. */
  SECURITY: {
    ACTIVITY: `${SECURITY_PREFIX}/activity`,
    /** Brojevi za istu pretragu i period kao lista. */
    ACTIVITY_STATS: `${SECURITY_PREFIX}/activity-stats`,
    EVENTS: `${SECURITY_PREFIX}/events`,
    EVENT_STATS: `${SECURITY_PREFIX}/event-stats`,
    EVENT_REVIEW: `${SECURITY_PREFIX}/events/:id/review`,
    /** Adresa i zemlja s koje osoba trenutno pristupa. */
    OWN_LOCATION: `${SECURITY_PREFIX}/own-location`,
    IP_ACCESS_STATS: `${SECURITY_PREFIX}/ip-access-stats`,
    IP_BLOCKS: `${SECURITY_PREFIX}/ip-blocks`,
    IP_BLOCK: `${SECURITY_PREFIX}/ip-blocks/:id`,
    SUSPICIOUS_ADDRESSES: `${SECURITY_PREFIX}/suspicious-addresses`,
    IP_EXCEPTIONS: `${SECURITY_PREFIX}/ip-exceptions`,
    IP_EXCEPTION: `${SECURITY_PREFIX}/ip-exceptions/:id`,
    RESTRICTION_STATS: `${SECURITY_PREFIX}/restriction-stats`,
    ALLOWED_COUNTRIES: `${SECURITY_PREFIX}/allowed-countries`,
    /** Svi dozvoljeni kodovi, za izbor zemlje. */
    ALLOWED_COUNTRY_CODES: `${SECURITY_PREFIX}/allowed-country-codes`,
    ALLOWED_COUNTRY: `${SECURITY_PREFIX}/allowed-countries/:id`,
    /** Zemlje iz kojih su zahtjevi odbijeni. */
    REJECTED_COUNTRIES: `${SECURITY_PREFIX}/rejected-countries`,
    EMAIL_DOMAINS: `${SECURITY_PREFIX}/blocked-email-domains`,
    EMAIL_DOMAIN: `${SECURITY_PREFIX}/blocked-email-domains/:id`,
  },
} as const;

/** Popunjava `:id` u putanji. */
export function withId(route: string, id: number | string): string {
  return route.replace(":id", String(id));
}

export function withPageKey(route: string, key: PublicPageKey): string {
  return route.replace(":key", key);
}

export function withSlug(route: string, slug: string): string {
  return route.replace(":slug", slug);
}
