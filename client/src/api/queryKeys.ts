import type { PageScreenKey } from "@shared/access/publicPageAccess";
import type { PublicPageKey } from "@shared/constants/publicPage.const";
import type { BankListQuery } from "@shared/validation/bank.schema";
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
import type { SupportTicketListQuery } from "@shared/validation/support.schema";
import type { UserBanksListQuery } from "@shared/validation/userBanks.schema";
import type { PackageListQuery, UserAccessListQuery } from "@shared/validation/access.schema";
import type { AccessHistoryQuery, UserListQuery } from "@shared/validation/user.schema";

export const queryKeys = {
  auth: {
    currentUser: ["auth", "current-user"],
  },
  account: {
    profile: ["account", "profile"],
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
    uploadImage: ["public-pages", "upload-image"],
  },
} as const;
