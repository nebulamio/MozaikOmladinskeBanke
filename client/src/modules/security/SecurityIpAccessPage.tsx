import type { ComponentType } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import { queryKeys } from "../../api/queryKeys";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { SecurityViewsPage } from "./components/SecurityViewsPage";
import { StatsRow } from "../../components/ui/StatsRow";
import { BlockList } from "./ip-access/BlockList";
import { ExceptionList } from "./ip-access/ExceptionList";
import { SuspiciousList } from "./ip-access/SuspiciousList";
import { fetchIpAccessStats } from "./security.api";
import type { SecurityListProps } from "./useSecurityDone";

const VIEW = { BLOCKS: "blocks", SUSPICIOUS: "suspicious", EXCEPTIONS: "exceptions" } as const;
type View = (typeof VIEW)[keyof typeof VIEW];
const VIEWS = Object.values(VIEW);

const LIST_BY_VIEW: Record<View, ComponentType<SecurityListProps>> = {
  [VIEW.BLOCKS]: BlockList,
  [VIEW.SUSPICIOUS]: SuspiciousList,
  [VIEW.EXCEPTIONS]: ExceptionList,
};

export function SecurityIpAccessPage() {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const stats = useQuery({ queryKey: queryKeys.security.ipAccessStats, queryFn: fetchIpAccessStats });

  return (
    <SecurityViewsPage
      screen={SCREEN.SECURITY_IP_ACCESS}
      summary={
        <StatsRow
          query={stats}
          labels={{
            activeBlocks: t("accessStats.activeBlocks"),
            autoBlocks: t("accessStats.autoBlocks"),
            failedLogins: t("accessStats.failedLogins"),
            exceptions: t("accessStats.exceptions"),
          }}
        />
      }
      views={VIEWS.map((value) => ({ value, label: t(`accessView.${value}`) }))}
      firstView={VIEW.BLOCKS}
      renderList={(view, props) => {
        const List = LIST_BY_VIEW[view];
        return <List {...props} />;
      }}
    />
  );
}
