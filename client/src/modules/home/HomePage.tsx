import { useId } from "react";
import { useTranslation } from "react-i18next";
import { Redirect } from "wouter";
import { SCREEN } from "@shared/access/catalog";
import type { MyAccess } from "@shared/api/accessContract";
import { CLIENT_ROUTE } from "../../app/clientRoutes.const";
import { LoadError } from "../../components/ui/LoadError";
import { LoadingState } from "../../components/ui/LoadingState";
import { PageTitle } from "../../components/ui/PageTitle";
import { useMyAccess } from "../access/useMyAccess";
import { useCurrentUser } from "../auth/useCurrentUser";
import { UserStats } from "../users/UserStats";

/** Početna prijavljene osobe; osobu koja nije prijavljena vodi na prijavu. */
export function HomePage() {
  const currentUser = useCurrentUser();
  const access = useMyAccess();

  if (currentUser.data === null) return <Redirect to={CLIENT_ROUTE.SIGN_IN} replace />;
  if (currentUser.data && access.data) {
    return <Welcome firstName={currentUser.data.firstName} screens={access.data.screens} />;
  }
  const failed = [currentUser, access].find(({ error }) => error !== null);
  if (failed) return <LoadError error={failed.error} onRetry={() => void failed.refetch()} />;
  return <LoadingState />;
}

function Welcome({ firstName, screens }: { firstName: string } & Pick<MyAccess, "screens">) {
  const { t } = useTranslation();
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="mx-auto w-full max-w-screen">
      <p className="text-hint text-muted">{t("nav.home")}</p>
      <PageTitle
        id={titleId}
        title={t("home.welcome", { name: firstName })}
        tabTitle={t("nav.home")}
        className="mb-4"
      />
      {screens.includes(SCREEN.USERS) && <UserStats />}
      {screens.length === 0 && (
        <p className="rounded-panel border border-divider bg-card p-4 shadow-panel">{t("home.noScreens")}</p>
      )}
    </section>
  );
}
