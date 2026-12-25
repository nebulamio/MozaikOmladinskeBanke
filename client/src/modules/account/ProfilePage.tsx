import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import type { OwnProfile } from "@shared/api/accountContract";
import { CLIENT_ROUTE } from "../../app/clientRoutes.const";
import { Avatar } from "../../components/ui/Avatar";
import { BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { Detail, DetailList } from "../../components/ui/DetailList";
import { PersonIcon } from "../../components/ui/icons";
import { LoadError } from "../../components/ui/LoadError";
import { LoadingState } from "../../components/ui/LoadingState";
import { PageHero } from "../../components/ui/PageHero";
import { formatDate } from "../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { fullName } from "../access/fullName";
import { NotificationPreferencesCard } from "./components/NotificationPreferencesCard";
import { useOwnProfile } from "./useOwnProfile";

/** Vlastiti profil prijavljene osobe; podaci se mijenjaju u Postavkama. */
export function ProfilePage() {
  const { t } = useTranslation();
  const { data: profile, error, refetch } = useOwnProfile();

  return (
    <div className="mx-auto w-full max-w-page">
      <PageHero title={t("nav.profile")} icon={PersonIcon} />
      <div className="mt-4 rounded-panel border border-divider bg-card p-4 shadow-panel sm:p-6">
        {profile && <ProfileCard profile={profile} />}
        {!profile && (error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />)}
      </div>
      <NotificationPreferencesCard />
    </div>
  );
}

function ProfileCard({ profile }: { profile: OwnProfile }) {
  const { t } = useTranslation(I18N_NAMESPACE.ACCOUNT);
  const { t: tAuth } = useTranslation(I18N_NAMESPACE.AUTH);
  const { email, personal } = profile;

  return (
    <>
      <div className="mb-4 flex min-w-0 items-center gap-3">
        <Avatar firstName={profile.firstName} lastName={profile.lastName} isSelf />
        <h2 className="min-w-0 font-heading text-lg font-bold wrap-anywhere">{fullName(profile)}</h2>
      </div>
      <DetailList>
        <Detail label={tAuth("field.email")}>{email}</Detail>
        {personal && (
          <>
            <Detail label={tAuth("field.birthDate")}>{formatDate(personal.birthDate)}</Detail>
            <Detail label={tAuth("field.gender")}>{tAuth(`gender.${personal.gender}`)}</Detail>
            <Detail label={tAuth("field.city")}>{personal.city}</Detail>
          </>
        )}
      </DetailList>
      <Link href={CLIENT_ROUTE.SETTINGS} className={`${BUTTON_STYLE.secondary} mt-4`}>
        {t("profile.edit")}
      </Link>
    </>
  );
}
