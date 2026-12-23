import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { UserDetails } from "@shared/api/accessContract";
import { formatDate } from "../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { PackageTags } from "../access/PackageTags";
import { AccountStateTag } from "./AccountStateTag";

function Detail({ label, isWide = false, children }: { label: string; isWide?: boolean; children: ReactNode }) {
  return (
    <div className={`min-w-0 rounded-field border border-divider bg-row px-3.5 py-2.5 ${isWide ? "sm:col-span-full" : ""}`}>
      <dt className="mb-0.5 text-hint text-muted">{label}</dt>
      <dd className="font-semibold wrap-anywhere">{children}</dd>
    </div>
  );
}

export function UserDetailsList({ details }: { details: UserDetails }) {
  const { t } = useTranslation(I18N_NAMESPACE.USERS);
  const { email, state, packages, createdAt, lastLoginAt, profile } = details;

  return (
    <dl className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
      <Detail label={t("field.email")}>{email}</Detail>
      <Detail label={t("field.state")}>
        <AccountStateTag state={state} />
      </Detail>
      <Detail label={t("field.createdAt")}>{formatDate(createdAt)}</Detail>
      <Detail label={t("field.lastLoginAt")}>{lastLoginAt ? formatDate(lastLoginAt) : t("neverSignedIn")}</Detail>
      {profile && (
        <>
          <Detail label={t("field.phone")}>{profile.phone}</Detail>
          <Detail label={t("field.city")}>{profile.city}</Detail>
          <Detail label={t("field.birthDate")}>{formatDate(profile.birthDate)}</Detail>
          <Detail label={t("field.gender")}>{t(`gender.${profile.gender}`)}</Detail>
        </>
      )}
      <Detail label={t("field.packages")} isWide>
        <PackageTags packages={packages} />
      </Detail>
    </dl>
  );
}
