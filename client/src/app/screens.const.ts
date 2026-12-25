import { lazy, type ComponentType } from "react";
import { SCREEN, type ScreenKey } from "@shared/access/catalog";
import { SCREEN_ROUTE } from "./clientRoutes.const";

// Svaki ekran je zaseban fajl u buildu: osoba preuzima samo ekrane koje otvori.
const ArticleCategoriesPage = lazy(() => import("../modules/articles/admin/ArticleCategoriesPage").then((module) => ({ default: module.ArticleCategoriesPage })));
const ArticlesPage = lazy(() => import("../modules/articles/admin/ArticlesPage").then((module) => ({ default: module.ArticlesPage })));
const BankPeoplePage = lazy(() => import("../modules/banks/team/BankPeoplePage").then((module) => ({ default: module.BankPeoplePage })));
const BanksPage = lazy(() => import("../modules/banks/BanksPage").then((module) => ({ default: module.BanksPage })));
const NotificationLogPage = lazy(() => import("../modules/notifications/NotificationLogPage").then((module) => ({ default: module.NotificationLogPage })));
const NotificationTemplatesPage = lazy(() => import("../modules/notifications/NotificationTemplatesPage").then((module) => ({ default: module.NotificationTemplatesPage })));
const PackagesPage = lazy(() => import("../modules/packages/PackagesPage").then((module) => ({ default: module.PackagesPage })));
const CallsAdminPage = lazy(() => import("../modules/calls/admin/CallsAdminPage").then((module) => ({ default: module.CallsAdminPage })));
const LegalPagesPage = lazy(() => import("../modules/public-pages/PublicPagesPage").then((module) => ({ default: module.LegalPagesPage })));
const PublicPagesPage = lazy(() => import("../modules/public-pages/PublicPagesPage").then((module) => ({ default: module.PublicPagesPage })));
const QuizResultsPage = lazy(() => import("../modules/quizzes/results/QuizResultsPage").then((module) => ({ default: module.QuizResultsPage })));
const QuizzesPage = lazy(() => import("../modules/quizzes/admin/QuizzesPage").then((module) => ({ default: module.QuizzesPage })));
const SecurityLogsPage = lazy(() => import("../modules/security/SecurityLogsPage").then((module) => ({ default: module.SecurityLogsPage })));
const SecurityEventsPage = lazy(() => import("../modules/security/SecurityEventsPage").then((module) => ({ default: module.SecurityEventsPage })));
const SecurityRestrictionsPage = lazy(() => import("../modules/security/SecurityRestrictionsPage").then((module) => ({ default: module.SecurityRestrictionsPage })));
const SecurityIpAccessPage = lazy(() => import("../modules/security/SecurityIpAccessPage").then((module) => ({ default: module.SecurityIpAccessPage })));
const SupportPage = lazy(() => import("../modules/support/SupportPage").then((module) => ({ default: module.SupportPage })));
const UserAccessPage = lazy(() => import("../modules/user-access/UserAccessPage").then((module) => ({ default: module.UserAccessPage })));
const UserBanksPage = lazy(() => import("../modules/user-banks/UserBanksPage").then((module) => ({ default: module.UserBanksPage })));
const UsersPage = lazy(() => import("../modules/users/UsersPage").then((module) => ({ default: module.UsersPage })));

/** Svaki ekran iz kataloga ima adresu i stranicu; meni i rute se prave odavde. */
export const SCREEN_PAGE: Record<ScreenKey, { path: string; Page: ComponentType }> = {
  [SCREEN.BANKS]: { path: SCREEN_ROUTE[SCREEN.BANKS], Page: BanksPage },
  [SCREEN.BANK_PEOPLE]: { path: SCREEN_ROUTE[SCREEN.BANK_PEOPLE], Page: BankPeoplePage },
  [SCREEN.CALLS]: { path: SCREEN_ROUTE[SCREEN.CALLS], Page: CallsAdminPage },
  [SCREEN.USERS]: { path: SCREEN_ROUTE[SCREEN.USERS], Page: UsersPage },
  [SCREEN.PACKAGES]: { path: SCREEN_ROUTE[SCREEN.PACKAGES], Page: PackagesPage },
  [SCREEN.USER_BANKS]: { path: SCREEN_ROUTE[SCREEN.USER_BANKS], Page: UserBanksPage },
  [SCREEN.USER_ACCESS]: { path: SCREEN_ROUTE[SCREEN.USER_ACCESS], Page: UserAccessPage },
  [SCREEN.NOTIFICATION_TEMPLATES]: {
    path: SCREEN_ROUTE[SCREEN.NOTIFICATION_TEMPLATES],
    Page: NotificationTemplatesPage,
  },
  [SCREEN.NOTIFICATION_LOG]: { path: SCREEN_ROUTE[SCREEN.NOTIFICATION_LOG], Page: NotificationLogPage },
  [SCREEN.PUBLIC_PAGES]: { path: SCREEN_ROUTE[SCREEN.PUBLIC_PAGES], Page: PublicPagesPage },
  [SCREEN.LEGAL_PAGES]: { path: SCREEN_ROUTE[SCREEN.LEGAL_PAGES], Page: LegalPagesPage },
  [SCREEN.ARTICLES]: { path: SCREEN_ROUTE[SCREEN.ARTICLES], Page: ArticlesPage },
  [SCREEN.ARTICLE_CATEGORIES]: { path: SCREEN_ROUTE[SCREEN.ARTICLE_CATEGORIES], Page: ArticleCategoriesPage },
  [SCREEN.QUIZZES]: { path: SCREEN_ROUTE[SCREEN.QUIZZES], Page: QuizzesPage },
  [SCREEN.QUIZ_RESULTS]: { path: SCREEN_ROUTE[SCREEN.QUIZ_RESULTS], Page: QuizResultsPage },
  [SCREEN.SUPPORT]: { path: SCREEN_ROUTE[SCREEN.SUPPORT], Page: SupportPage },
  [SCREEN.SECURITY_LOGS]: { path: SCREEN_ROUTE[SCREEN.SECURITY_LOGS], Page: SecurityLogsPage },
  [SCREEN.SECURITY_EVENTS]: { path: SCREEN_ROUTE[SCREEN.SECURITY_EVENTS], Page: SecurityEventsPage },
  [SCREEN.SECURITY_RESTRICTIONS]: { path: SCREEN_ROUTE[SCREEN.SECURITY_RESTRICTIONS], Page: SecurityRestrictionsPage },
  [SCREEN.SECURITY_IP_ACCESS]: { path: SCREEN_ROUTE[SCREEN.SECURITY_IP_ACCESS], Page: SecurityIpAccessPage },
};
