import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { MyAccess } from "@shared/api/accessContract";
import { HomeIcon } from "../../components/ui/icons";
import { LoadError } from "../../components/ui/LoadError";
import { LoadingState } from "../../components/ui/LoadingState";
import { PageHero } from "../../components/ui/PageHero";
import { useMyAccess } from "../access/useMyAccess";
import { useCurrentUser } from "../auth/useCurrentUser";
import { UserStats } from "../users/UserStats";

/** Početna prijavljene osobe; prva stranica poslije prijave. */
export function HomePage() {
  const currentUser = useCurrentUser();
  const access = useMyAccess();

  if (currentUser.data && access.data) {
    return <Welcome firstName={currentUser.data.firstName} screens={access.data.screens} />;
  }
  const failed = [currentUser, access].find(({ error }) => error !== null);
  if (failed) return <LoadError error={failed.error} onRetry={() => void failed.refetch()} />;
  return <LoadingState />;
}

function Welcome({ firstName, screens }: { firstName: string } & Pick<MyAccess, "screens">) {
  const { t } = useTranslation();
  return (
    <div className="mx-auto w-full max-w-screen space-y-4">
      <PageHero
        title={t("home.welcome", { name: firstName })}
        icon={HomeIcon}
        breadcrumb={t("nav.home")}
        tabTitle={t("nav.home")}
      />
      {screens.includes(SCREEN.USERS) && <UserStats />}
      {screens.length === 0 && (
        <p className="rounded-panel border border-divider bg-card p-4 shadow-panel">{t("home.noScreens")}</p>
      )}
    </div>
  );
}
