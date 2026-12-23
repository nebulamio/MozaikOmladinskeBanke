import { useTranslation } from "react-i18next";
import { Redirect } from "wouter";
import { CLIENT_ROUTE, SCREEN_ROUTE } from "../../app/clientRoutes.const";
import { LoadError } from "../../components/ui/LoadError";
import { LoadingState } from "../../components/ui/LoadingState";
import { PageCard } from "../../components/ui/PageCard";
import { useMyAccess } from "../access/useMyAccess";
import { useCurrentUser } from "../auth/useCurrentUser";

/** Početna vodi na prvi dozvoljeni ekran, a osobu koja nije prijavljena na prijavu. */
export function HomePage() {
  const { t } = useTranslation();
  const currentUser = useCurrentUser();
  const access = useMyAccess();

  if (currentUser.data === null) return <Redirect to={CLIENT_ROUTE.SIGN_IN} replace />;
  if (currentUser.data && access.data) {
    const [firstScreen] = access.data.screens;
    if (firstScreen) return <Redirect to={SCREEN_ROUTE[firstScreen]} replace />;
    const { firstName, lastName } = currentUser.data;
    return (
      <PageCard title={`${firstName} ${lastName}`} width="form">
        <p>{t("home.noScreens")}</p>
      </PageCard>
    );
  }
  const failed = [currentUser, access].find(({ error }) => error !== null);
  if (failed) return <LoadError error={failed.error} onRetry={() => void failed.refetch()} />;
  return <LoadingState />;
}
