import type { PageScreenKey } from "@shared/access/publicPageAccess";
import type { PublicPageKey } from "@shared/constants/publicPage.const";
import type { ArticleCategoryListQuery, ArticleListQuery, PublicArticleListQuery } from "@shared/validation/articleQuery.schema";
import type { BankListQuery, PublicBankListQuery } from "@shared/validation/bank.schema";
import type { CallBankOptionsQuery, CallListQuery, PublicCallListQuery } from "@shared/validation/callQuery.schema";
import type { BankPeopleListQuery, TeamCandidatesQuery } from "@shared/validation/bankTeam.schema";
import type { NotificationEmailListQuery, NotificationTemplateListQuery } from "@shared/validation/notification.schema";
import type {
  ActivityListQuery,
  ActivityStatsQuery,
  AddedListQuery,
  IpBlockListQuery,
  RejectedCountryListQuery,
  SecurityEventListQuery,
  SuspiciousAddressListQuery,
} from "@shared/validation/security.schema";
import type { QuizListQuery, QuizSubmissionFilter, QuizSubmissionListQuery } from "@shared/validation/quizQuery.schema";
import type { SupportTicketListQuery } from "@shared/validation/support.schema";
import type { UserBanksListQuery } from "@shared/validation/userBanks.schema";
import type { PackageListQuery, UserAccessListQuery } from "@shared/validation/access.schema";
import type { AccessHistoryQuery, UserListQuery } from "@shared/validation/user.schema";

export const queryKeys = {
  auth: {
    currentUser: ["auth", "current-user"],
    resetLink: (token: string) => ["auth", "reset-link", token],
  },
  account: {
    profile: ["account", "profile"],
    notificationPreferences: ["account", "notification-preferences"],
  },
  access: {
    mine: ["access", "mine"],
  },
  users: {
    all: ["users"],
    lists: ["users", "list"],
    list: (query: Partial<UserListQuery>) => ["users", "list", query],
    details: (id: number) => ["users", "details", id],
    accessHistory: (id: number, query: Partial<AccessHistoryQuery>) => ["users", "access-history", id, query],
  },
  packages: {
    all: ["packages"],
    lists: ["packages", "list"],
    options: ["packages", "options"],
    list: (query: Partial<PackageListQuery>) => ["packages", "list", query],
    details: (id: number) => ["packages", "details", id],
  },
  banks: {
    lists: ["banks", "list"],
    list: (query: Partial<BankListQuery>) => ["banks", "list", query],
    details: (id: number) => ["banks", "details", id],
    year: (id: number, year: number) => ["banks", "year", id, year],
    publicList: (query: Partial<PublicBankListQuery>) => ["banks", "list", "public", query],
    publicDetails: (slug: string) => ["banks", "public-details", slug],
    publicYear: (slug: string, year: number) => ["banks", "public-year", slug, year],
  },
  /** Tim i Ljudi čitaju iste dodjele, pa se poslije izmjene osvježavaju zajedno. */
  bankTeam: {
    all: ["bank-team"],
    team: (bankId: number, year: number) => ["bank-team", "team", bankId, year],
    peopleLists: ["bank-team", "people"],
    people: (query: Partial<BankPeopleListQuery>) => ["bank-team", "people", query],
    candidates: ["bank-team", "candidates"],
    candidateList: (query: Partial<TeamCandidatesQuery>) => ["bank-team", "candidates", query],
    person: (id: number, year: number) => ["bank-team", "person", id, year],
    bankOptions: (year: number) => ["bank-team", "bank-options", year],
  },
  images: {
    /** Ključ slanja slike, po kojem forma zna da slanje još traje. */
    upload: ["images", "upload"],
  },
  calls: {
    /** Poslije svake izmjene poziva osvježavaju se liste, i javna. */
    lists: ["calls", "list"],
    list: (query: Partial<CallListQuery>) => ["calls", "list", "admin", query],
    details: (id: number) => ["calls", "details", id],
    years: ["calls", "years"],
    /** Ponuda banaka za svaku godinu i vrstu granta. */
    allBankOptions: ["calls", "bank-options"],
    bankOptions: (query: CallBankOptionsQuery) => ["calls", "bank-options", query],
    /** Dok godina ili vrsta granta nisu izabrane. */
    noBankOptions: ["calls", "bank-options", "none"],
    publicList: (query: Partial<PublicCallListQuery>) => ["calls", "list", "public", query],
    publicStats: ["calls", "list", "public-stats"],
    /** Sve javne stranice poziva; osvježavaju se poslije izmjene poziva. */
    allPublicDetails: ["calls", "public-details"],
    publicDetails: (slug: string) => ["calls", "public-details", slug],
    /** Sadržaj stranice poziva za osobu koja uređuje. */
    page: (id: number) => ["calls", "page", id],
  },
  articles: {
    /** Sve što prikazuje članke i kategorije; poslije svake izmjene se osvježava zajedno. */
    views: ["articles", "view"],
    lists: ["articles", "view", "list"],
    list: (query: Partial<ArticleListQuery>) => ["articles", "view", "list", query],
    categoryLists: ["articles", "view", "category-list"],
    categoryList: (query: Partial<ArticleCategoryListQuery>) => ["articles", "view", "category-list", query],
    categoryOptions: ["articles", "view", "category-options"],
    publicList: (query: Partial<PublicArticleListQuery>) => ["articles", "view", "public-list", query],
    publicCategories: ["articles", "view", "public-categories"],
    publicDetails: (slug: string) => ["articles", "view", "public-details", slug],
    /** Stranica članka za osobu s pristupom, i neobjavljena. */
    draft: (slug: string) => ["articles", "view", "draft", slug],
    /** Podaci forme se ne osvježavaju dok je otvorena. */
    details: (id: number) => ["articles", "details", id],
    categoryDetails: (id: number) => ["articles", "category-details", id],
  },
  userAccess: {
    all: ["user-access"],
    lists: ["user-access", "list"],
    list: (query: Partial<UserAccessListQuery>) => ["user-access", "list", query],
    details: (id: number) => ["user-access", "details", id],
  },
  userBanks: {
    lists: ["user-banks", "list"],
    list: (query: Partial<UserBanksListQuery>) => ["user-banks", "list", query],
    details: (id: number, year: number) => ["user-banks", "details", id, year],
  },
  notificationTemplates: {
    all: ["notification-templates"],
    list: (query: Partial<NotificationTemplateListQuery>) => ["notification-templates", "list", query],
    details: (id: number) => ["notification-templates", "details", id],
    preview: (id: number) => ["notification-templates", "preview", id],
  },
  notificationEmails: {
    list: (query: Partial<NotificationEmailListQuery>) => ["notification-emails", "list", query],
    details: (id: number) => ["notification-emails", "details", id],
  },
  support: {
    /** Lista, brojevi i tiket; poslije svake izmjene se osvježavaju zajedno. */
    tickets: ["support", "tickets"],
    list: (query: Partial<SupportTicketListQuery>) => ["support", "tickets", "list", query],
    stats: ["support", "tickets", "stats"],
    details: (id: number) => ["support", "tickets", "details", id],
    assignees: ["support", "assignees"],
  },
  quizzes: {
    lists: ["quizzes", "list"],
    list: (query: Partial<QuizListQuery>) => ["quizzes", "list", query],
    allDetails: ["quizzes", "details"],
    details: (id: number) => ["quizzes", "details", id],
    /** Odvojeno od pregleda: forma uvijek kreće od svježih podataka, zbog verzije. */
    form: (id: number) => ["quizzes", "form", id],
    bankOptions: (id: number) => ["quizzes", "bank-options", id],
    /** Objavljeni kvizovi za blok na stranici. */
    options: ["quizzes", "options"],
    /** `null`: posjetilac. */
    publicDetails: (slug: string, userId: number | null) => ["quizzes", "public-details", slug, userId],
  },
  quizResults: {
    quizzes: ["quiz-results", "quizzes"],
    list: (query: Partial<QuizSubmissionListQuery>) => ["quiz-results", "list", query],
    stats: (filter: Partial<QuizSubmissionFilter>) => ["quiz-results", "stats", filter],
    details: (id: number) => ["quiz-results", "details", id],
  },
  security: {
    /** Svaka izmjena pravila je i događaj, pa se poslije nje osvježava sve. */
    all: ["security"],
    activity: (query: Partial<ActivityListQuery>) => ["security", "activity", query],
    activityStats: (query: Partial<ActivityStatsQuery>) => ["security", "activity-stats", query],
    events: (query: Partial<SecurityEventListQuery>) => ["security", "events", query],
    eventStats: ["security", "event-stats"],
    ownLocation: ["security", "own-location"],
    allowedCountryCodes: ["security", "allowed-country-codes"],
    ipAccessStats: ["security", "ip-access-stats"],
    ipBlocks: (query: Partial<IpBlockListQuery>) => ["security", "ip-blocks", query],
    suspiciousAddresses: (query: Partial<SuspiciousAddressListQuery>) => ["security", "suspicious-addresses", query],
    ipExceptions: (query: Partial<AddedListQuery>) => ["security", "ip-exceptions", query],
    restrictionStats: ["security", "restriction-stats"],
    allowedCountries: (query: Partial<AddedListQuery>) => ["security", "allowed-countries", query],
    rejectedCountries: (query: Partial<RejectedCountryListQuery>) => ["security", "rejected-countries", query],
    emailDomains: (query: Partial<AddedListQuery>) => ["security", "email-domains", query],
  },
  publicPages: {
    list: (screen: PageScreenKey) => ["public-pages", "list", screen],
    content: (key: PublicPageKey) => ["public-pages", "content", key],
    draft: (key: PublicPageKey) => ["public-pages", "draft", key],
  },
} as const;
