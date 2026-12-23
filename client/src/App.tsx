import type { ComponentType } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Route, Switch } from "wouter";
import { CLIENT_ROUTE } from "./app/clientRoutes.const";
import { PublicLayout } from "./app/layout/PublicLayout";
import { AnnouncerProvider } from "./components/ui/Announcer";
import { GuestRoute } from "./modules/auth/GuestRoute";
import { ForgotPasswordPage } from "./modules/auth/pages/ForgotPasswordPage";
import { NewPasswordPage } from "./modules/auth/pages/NewPasswordPage";
import { RegisterPage } from "./modules/auth/pages/RegisterPage";
import { SignInPage } from "./modules/auth/pages/SignInPage";
import { VerifyEmailPage } from "./modules/auth/pages/VerifyEmailPage";
import { PendingVerificationProvider } from "./modules/auth/PendingVerificationContext";
import { HomePage } from "./modules/home/HomePage";
import { NotFoundPage } from "./modules/home/NotFoundPage";
import { LegalPage } from "./modules/legal/LegalPage";

const queryClient = new QueryClient({
  defaultOptions: {
    // Zadano ponašanje bez mreže zadrži zahtjev na čekanju; ovako odmah padne i osoba dobije poruku.
    queries: { networkMode: "always" },
    mutations: { networkMode: "always" },
  },
});

function guestOnly(Page: ComponentType) {
  return (
    <GuestRoute>
      <Page />
    </GuestRoute>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <PendingVerificationProvider>
        <AnnouncerProvider>
          <PublicLayout>
            <Switch>
              <Route path={CLIENT_ROUTE.HOME} component={HomePage} />
              <Route path={CLIENT_ROUTE.SIGN_IN}>{guestOnly(SignInPage)}</Route>
              <Route path={CLIENT_ROUTE.REGISTER}>{guestOnly(RegisterPage)}</Route>
              <Route path={CLIENT_ROUTE.VERIFY_EMAIL}>{guestOnly(VerifyEmailPage)}</Route>
              <Route path={CLIENT_ROUTE.FORGOT_PASSWORD}>{guestOnly(ForgotPasswordPage)}</Route>
              <Route path={CLIENT_ROUTE.NEW_PASSWORD}>{guestOnly(NewPasswordPage)}</Route>
              <Route path={CLIENT_ROUTE.TERMS_OF_USE}>
                <LegalPage documentKey="termsOfUse" />
              </Route>
              <Route path={CLIENT_ROUTE.PRIVACY_POLICY}>
                <LegalPage documentKey="privacyPolicy" />
              </Route>
              <Route component={NotFoundPage} />
            </Switch>
          </PublicLayout>
        </AnnouncerProvider>
      </PendingVerificationProvider>
    </QueryClientProvider>
  );
}
