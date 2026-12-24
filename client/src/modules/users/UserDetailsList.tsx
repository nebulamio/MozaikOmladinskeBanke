import { useTranslation } from "react-i18next";
import type { UserDetails } from "@shared/api/accessContract";
import { Detail, DetailList } from "../../components/ui/DetailList";
import { formatDate } from "../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { AccountStateTag } from "./AccountStateTag";
import { UserAccessTags } from "./UserAccessTags";

interface UserDetailsListProps {
  details: UserDetails;
  /** Bez emaila i ličnih podataka, kad su oni u formi iznad. */
  isAccountOnly?: boolean;
}

export function UserDetailsList({ details, isAccountOnly = false }: UserDetailsListProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USERS);
  const { email, state, createdAt, lastLoginAt, profile } = details;

  return (
    <DetailList>
      {!isAccountOnly && <Detail label={t("field.email")}>{email}</Detail>}
      <Detail label={t("field.state")}>
        <AccountStateTag state={state} />
      </Detail>
      <Detail label={t("field.createdAt")}>{formatDate(createdAt)}</Detail>
      <Detail label={t("field.lastLoginAt")}>{lastLoginAt ? formatDate(lastLoginAt) : t("neverSignedIn")}</Detail>
      {profile && !isAccountOnly && (
        <>
          <Detail label={t("field.phone")}>{profile.phone}</Detail>
          <Detail label={t("field.city")}>{profile.city}</Detail>
          <Detail label={t("field.birthDate")}>{formatDate(profile.birthDate)}</Detail>
          <Detail label={t("field.gender")}>{t(`gender.${profile.gender}`)}</Detail>
        </>
      )}
      <Detail label={t("field.packages")} isWide>
        <UserAccessTags user={details} />
      </Detail>
    </DetailList>
  );
}
