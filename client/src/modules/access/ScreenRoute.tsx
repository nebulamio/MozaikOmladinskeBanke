import { Suspense, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Redirect } from "wouter";
import type { ScreenKey } from "@shared/access/catalog";
import { CLIENT_ROUTE } from "../../app/clientRoutes.const";
import { LoadError } from "../../components/ui/LoadError";
import { LoadingState } from "../../components/ui/LoadingState";
import { PageCard } from "../../components/ui/PageCard";
import { useCurrentUser } from "../auth/useCurrentUser";
import { ScreenLoadBoundary } from "./ScreenLoadBoundary";
import { useMyAccess } from "./useMyAccess";

/** Ekran iz kataloga: traži prijavu i pravo pregleda; bez prava kaže to umjesto praznog ekrana. */
export function ScreenRoute({ screen, children }: { screen: ScreenKey; children: ReactNode }) {
  const { t } = useTranslation();
  const currentUser = useCurrentUser();
  const access = useMyAccess();

  if (currentUser.data === null) return <Redirect to={CLIENT_ROUTE.SIGN_IN} replace />;
  if (access.data) {
    return access.data.screens.includes(screen) ? (
      // Kod ekrana se učitava tek kad se ekran otvori.
      <ScreenLoadBoundary>
        <Suspense fallback={<LoadingState />}>{children}</Suspense>
      </ScreenLoadBoundary>
    ) : (
      <PageCard title={t("noAccess.title")} width="form">
        <p>{t("noAccess.text")}</p>
      </PageCard>
    );
  }
  const failed = [currentUser, access].find(({ error }) => error !== null);
  if (failed) return <LoadError error={failed.error} onRetry={() => void failed.refetch()} />;
  return <LoadingState />;
}
