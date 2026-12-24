import type { ComponentType } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import { queryKeys } from "../../api/queryKeys";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { SecurityViewsPage } from "./components/SecurityViewsPage";
import { StatsRow } from "../../components/ui/StatsRow";
import { AllowedCountryList } from "./restrictions/AllowedCountryList";
import { BlockedDomainList } from "./restrictions/BlockedDomainList";
import { RejectedCountryList } from "./restrictions/RejectedCountryList";
import { fetchRestrictionStats } from "./security.api";
import type { SecurityListProps } from "./useSecurityDone";

const VIEW = { COUNTRIES: "countries", REJECTED: "rejected", DOMAINS: "domains" } as const;
type View = (typeof VIEW)[keyof typeof VIEW];
const VIEWS = Object.values(VIEW);

const LIST_BY_VIEW: Record<View, ComponentType<SecurityListProps>> = {
  [VIEW.COUNTRIES]: AllowedCountryList,
  [VIEW.REJECTED]: RejectedCountryList,
  [VIEW.DOMAINS]: BlockedDomainList,
};

export function SecurityRestrictionsPage() {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const stats = useQuery({ queryKey: queryKeys.security.restrictionStats, queryFn: fetchRestrictionStats });

  return (
    <SecurityViewsPage
      screen={SCREEN.SECURITY_RESTRICTIONS}
      summary={
        <StatsRow
          query={stats}
          labels={{
            allowedCountries: t("restrictionStats.allowedCountries"),
            rejectedVisits: t("restrictionStats.rejectedVisits"),
            blockedDomains: t("restrictionStats.blockedDomains"),
            rejectedRegistrations: t("restrictionStats.rejectedRegistrations"),
          }}
        />
      }
      views={VIEWS.map((value) => ({ value, label: t(`restrictionView.${value}`) }))}
      firstView={VIEW.COUNTRIES}
      renderList={(view, props) => {
        const List = LIST_BY_VIEW[view];
        return <List {...props} />;
      }}
    />
  );
}
