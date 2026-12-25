import type { ComponentType } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Route, Switch } from "wouter";
import { SCREEN } from "@shared/access/catalog";
import { PUBLIC_PAGE_PATH } from "@shared/constants/publicPage.const";
import {
  CLIENT_ROUTE,
  SETTINGS_ROUTE,
  SETTINGS_SECTION,
} from "./app/clientRoutes.const";
import { AppLayout } from "./app/layout/AppLayout";
import { PLACEHOLDER_PAGES, PUBLIC_PLACEHOLDER_PAGES } from "./app/placeholderPages.const";
import { queryClient } from "./app/queryClient";
import { SCREEN_PAGE } from "./app/screens.const";
import { AnnouncerProvider } from "./components/ui/Announcer";
import { ScreenRoute } from "./modules/access/ScreenRoute";
import { ProfilePage } from "./modules/account/ProfilePage";
import { SettingsPage } from "./modules/account/SettingsPage";
import { ArticlePage } from "./modules/articles/page/ArticlePage";
import { GuestRoute } from "./modules/auth/GuestRoute";
import { CompleteProfilePage } from "./modules/auth/pages/CompleteProfilePage";
import { ProfileGate } from "./modules/auth/ProfileGate";
import { ForgotPasswordPage } from "./modules/auth/pages/ForgotPasswordPage";
import { NewPasswordRoute } from "./modules/auth/pages/NewPasswordRoute";
import { RegisterPage } from "./modules/auth/pages/RegisterPage";
import { SignInPage } from "./modules/auth/pages/SignInPage";
import { VerifyEmailPage } from "./modules/auth/pages/VerifyEmailPage";
import { SignedInRoute } from "./modules/auth/SignedInRoute";
import { PendingVerificationProvider } from "./modules/auth/PendingVerificationContext";
import { PublicBankPage } from "./modules/banks/public/PublicBankPage";
import { PublicBanksPage } from "./modules/banks/public/PublicBanksPage";
import { CallsPage } from "./modules/calls/list/CallsPage";
import { CallPage } from "./modules/calls/page/CallPage";
import { CookieConsentProvider } from "./modules/cookie-consent/CookieConsentContext";
import { HelpPage } from "./modules/help/HelpPage";
import { HomePage } from "./modules/home/HomePage";
import { NotFoundPage } from "./modules/home/NotFoundPage";
import { PlaceholderPage } from "./modules/placeholder/PlaceholderPage";
import { PublicPlaceholderPage } from "./modules/placeholder/PublicPlaceholderPage";
import { LegalPage } from "./modules/legal/LegalPage";
import { LEGAL_PAGE_KEYS } from "./modules/legal/legalPages.const";
import { QuizPage } from "./modules/quizzes/page/QuizPage";
import { LandingPage } from "./modules/public-pages/landing/LandingPage";
import { ResultsPage } from "./modules/public-pages/results/ResultsPage";

function guestOnly(Page: ComponentType) {
  return (
    <GuestRoute>
      <Page />
    </GuestRoute>
  );
}

export function App() {
  const { t } = useTranslation();
  return (
    <QueryClientProvider client={queryClient}>
      <PendingVerificationProvider>
        <AnnouncerProvider>
          <CookieConsentProvider>
            <AppLayout>
              <ProfileGate>
                <Switch>
                  <Route path={CLIENT_ROUTE.LANDING} component={LandingPage} />
                  <Route path={CLIENT_ROUTE.HOME}>
                    <SignedInRoute>
                      <HomePage />
                    </SignedInRoute>
                  </Route>
                  <Route path={CLIENT_ROUTE.COMPLETE_PROFILE}>
                    <SignedInRoute>
                      <CompleteProfilePage />
                    </SignedInRoute>
                  </Route>
                  <Route path={CLIENT_ROUTE.SIGN_IN}>{guestOnly(SignInPage)}</Route>
                  <Route path={CLIENT_ROUTE.REGISTER}>{guestOnly(RegisterPage)}</Route>
                  <Route path={CLIENT_ROUTE.VERIFY_EMAIL}>{guestOnly(VerifyEmailPage)}</Route>
                  <Route path={CLIENT_ROUTE.FORGOT_PASSWORD}>{guestOnly(ForgotPasswordPage)}</Route>
                  <Route path={CLIENT_ROUTE.NEW_PASSWORD} component={NewPasswordRoute} />
                  {LEGAL_PAGE_KEYS.map((page) => (
                    <Route key={page} path={PUBLIC_PAGE_PATH[page]}>
                      <LegalPage pageKey={page} />
                    </Route>
                  ))}
                  <Route path={CLIENT_ROUTE.HELP} component={HelpPage} />
                  <Route path={CLIENT_ROUTE.RESULTS} component={ResultsPage} />
                  <Route path={CLIENT_ROUTE.YOUTH_BANKS} component={PublicBanksPage} />
                  <Route path={CLIENT_ROUTE.YOUTH_BANK} component={PublicBankPage} />
                  <Route path={CLIENT_ROUTE.ARTICLE} component={ArticlePage} />
                  <Route path={CLIENT_ROUTE.CALLS} component={CallsPage} />
                  <Route path={CLIENT_ROUTE.CALL} component={CallPage} />
                  <Route path={CLIENT_ROUTE.QUIZ} component={QuizPage} />
                  {Object.values(SCREEN).map((screen) => {
                    const { path, Page } = SCREEN_PAGE[screen];
                    return (
                      <Route key={screen} path={path}>
                        <ScreenRoute screen={screen}>
                          <Page />
                        </ScreenRoute>
                      </Route>
                    );
                  })}
                  <Route path={CLIENT_ROUTE.PROFILE}>
                    <SignedInRoute>
                      <ProfilePage />
                    </SignedInRoute>
                  </Route>
                  {Object.values(SETTINGS_SECTION).map((section) => (
                    <Route key={section} path={SETTINGS_ROUTE[section]}>
                      <SignedInRoute>
                        <SettingsPage section={section} />
                      </SignedInRoute>
                    </Route>
                  ))}
                  {PUBLIC_PLACEHOLDER_PAGES.map(({ path, label }) => (
                    <Route key={path} path={path}>
                      <PublicPlaceholderPage title={t(label)} />
                    </Route>
                  ))}
                  {PLACEHOLDER_PAGES.map(({ path, label, icon }) => (
                    <Route key={path} path={path}>
                      <SignedInRoute>
                        <PlaceholderPage title={t(label)} icon={icon} />
                      </SignedInRoute>
                    </Route>
                  ))}
                  <Route component={NotFoundPage} />
                </Switch>
              </ProfileGate>
            </AppLayout>
          </CookieConsentProvider>
        </AnnouncerProvider>
      </PendingVerificationProvider>
    </QueryClientProvider>
  );
}
