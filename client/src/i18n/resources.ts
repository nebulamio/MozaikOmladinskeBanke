import { LOCALES, type Locale } from "@shared/constants/locale.const";
import { account as bsAccount } from "./locales/bs/account";
import { articles as bsArticles } from "./locales/bs/articles";
import { auth as bsAuth } from "./locales/bs/auth";
import { common as bsCommon } from "./locales/bs/common";
import { cookieConsent as bsCookieConsent } from "./locales/bs/cookieConsent";
import { errors as bsErrors } from "./locales/bs/errors";
import { help as bsHelp } from "./locales/bs/help";
import { legal as bsLegal } from "./locales/bs/legal";
import { access as bsAccess } from "./locales/bs/access";
import { banks as bsBanks } from "./locales/bs/banks";
import { callList as bsCallList } from "./locales/bs/callList";
import { callPage as bsCallPage } from "./locales/bs/callPage";
import { calls as bsCalls } from "./locales/bs/calls";
import { notifications as bsNotifications } from "./locales/bs/notifications";
import { packages as bsPackages } from "./locales/bs/packages";
import { publicBanks as bsPublicBanks } from "./locales/bs/publicBanks";
import { publicPages as bsPublicPages } from "./locales/bs/publicPages";
import { quizPage as bsQuizPage } from "./locales/bs/quizPage";
import { quizzes as bsQuizzes } from "./locales/bs/quizzes";
import { security as bsSecurity } from "./locales/bs/security";
import { support as bsSupport } from "./locales/bs/support";
import { userAccess as bsUserAccess } from "./locales/bs/userAccess";
import { userBanks as bsUserBanks } from "./locales/bs/userBanks";
import { users as bsUsers } from "./locales/bs/users";
import { account as enAccount } from "./locales/en/account";
import { articles as enArticles } from "./locales/en/articles";
import { auth as enAuth } from "./locales/en/auth";
import { common as enCommon } from "./locales/en/common";
import { cookieConsent as enCookieConsent } from "./locales/en/cookieConsent";
import { errors as enErrors } from "./locales/en/errors";
import { help as enHelp } from "./locales/en/help";
import { legal as enLegal } from "./locales/en/legal";
import { access as enAccess } from "./locales/en/access";
import { banks as enBanks } from "./locales/en/banks";
import { callList as enCallList } from "./locales/en/callList";
import { callPage as enCallPage } from "./locales/en/callPage";
import { calls as enCalls } from "./locales/en/calls";
import { notifications as enNotifications } from "./locales/en/notifications";
import { packages as enPackages } from "./locales/en/packages";
import { publicBanks as enPublicBanks } from "./locales/en/publicBanks";
import { publicPages as enPublicPages } from "./locales/en/publicPages";
import { quizPage as enQuizPage } from "./locales/en/quizPage";
import { quizzes as enQuizzes } from "./locales/en/quizzes";
import { security as enSecurity } from "./locales/en/security";
import { support as enSupport } from "./locales/en/support";
import { userAccess as enUserAccess } from "./locales/en/userAccess";
import { userBanks as enUserBanks } from "./locales/en/userBanks";
import { users as enUsers } from "./locales/en/users";
import { I18N_NAMESPACE, type I18nNamespace } from "./namespaces";

// `satisfies` traži katalog za svaki modul iz I18N_NAMESPACE.
const bs = {
  [I18N_NAMESPACE.COMMON]: bsCommon,
  [I18N_NAMESPACE.ERRORS]: bsErrors,
  [I18N_NAMESPACE.AUTH]: bsAuth,
  [I18N_NAMESPACE.ACCOUNT]: bsAccount,
  [I18N_NAMESPACE.LEGAL]: bsLegal,
  [I18N_NAMESPACE.ACCESS]: bsAccess,
  [I18N_NAMESPACE.USERS]: bsUsers,
  [I18N_NAMESPACE.PACKAGES]: bsPackages,
  [I18N_NAMESPACE.USER_ACCESS]: bsUserAccess,
  [I18N_NAMESPACE.USER_BANKS]: bsUserBanks,
  [I18N_NAMESPACE.BANKS]: bsBanks,
  [I18N_NAMESPACE.PUBLIC_BANKS]: bsPublicBanks,
  [I18N_NAMESPACE.CALLS]: bsCalls,
  [I18N_NAMESPACE.CALL_LIST]: bsCallList,
  [I18N_NAMESPACE.CALL_PAGE]: bsCallPage,
  [I18N_NAMESPACE.PUBLIC_PAGES]: bsPublicPages,
  [I18N_NAMESPACE.ARTICLES]: bsArticles,
  [I18N_NAMESPACE.QUIZZES]: bsQuizzes,
  [I18N_NAMESPACE.QUIZ_PAGE]: bsQuizPage,
  [I18N_NAMESPACE.HELP]: bsHelp,
  [I18N_NAMESPACE.SUPPORT]: bsSupport,
  [I18N_NAMESPACE.SECURITY]: bsSecurity,
  [I18N_NAMESPACE.NOTIFICATIONS]: bsNotifications,
  [I18N_NAMESPACE.COOKIE_CONSENT]: bsCookieConsent,
} satisfies Record<I18nNamespace, object>;

/** Oblik izvornog kataloga; iz njega i18next izvodi tipove ključeva. */
export type Resources = typeof bs;

// Tip traži katalog za svaki jezik iz LOCALES, s istim modulima kao `bs`.
export const resources: Record<Locale, Resources> = {
  [LOCALES.BS]: bs,
  [LOCALES.EN]: {
    [I18N_NAMESPACE.COMMON]: enCommon,
    [I18N_NAMESPACE.ERRORS]: enErrors,
    [I18N_NAMESPACE.AUTH]: enAuth,
    [I18N_NAMESPACE.ACCOUNT]: enAccount,
    [I18N_NAMESPACE.LEGAL]: enLegal,
    [I18N_NAMESPACE.ACCESS]: enAccess,
    [I18N_NAMESPACE.USERS]: enUsers,
    [I18N_NAMESPACE.PACKAGES]: enPackages,
    [I18N_NAMESPACE.USER_ACCESS]: enUserAccess,
    [I18N_NAMESPACE.USER_BANKS]: enUserBanks,
    [I18N_NAMESPACE.BANKS]: enBanks,
    [I18N_NAMESPACE.PUBLIC_BANKS]: enPublicBanks,
  [I18N_NAMESPACE.CALLS]: enCalls,
  [I18N_NAMESPACE.CALL_LIST]: enCallList,
  [I18N_NAMESPACE.CALL_PAGE]: enCallPage,
    [I18N_NAMESPACE.PUBLIC_PAGES]: enPublicPages,
    [I18N_NAMESPACE.ARTICLES]: enArticles,
    [I18N_NAMESPACE.QUIZZES]: enQuizzes,
    [I18N_NAMESPACE.QUIZ_PAGE]: enQuizPage,
    [I18N_NAMESPACE.HELP]: enHelp,
    [I18N_NAMESPACE.SUPPORT]: enSupport,
    [I18N_NAMESPACE.SECURITY]: enSecurity,
    [I18N_NAMESPACE.NOTIFICATIONS]: enNotifications,
    [I18N_NAMESPACE.COOKIE_CONSENT]: enCookieConsent,
  },
};
