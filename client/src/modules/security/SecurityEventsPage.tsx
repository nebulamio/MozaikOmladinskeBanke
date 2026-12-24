import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import { SECURITY_EVENT_VIEW } from "@shared/constants/securityEvent.const";
import { queryKeys } from "../../api/queryKeys";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { SecurityViewsPage } from "./components/SecurityViewsPage";
import { StatsRow } from "../../components/ui/StatsRow";
import { EventList } from "./events/EventList";
import { fetchSecurityEventStats } from "./security.api";

const VIEWS = Object.values(SECURITY_EVENT_VIEW);

export function SecurityEventsPage() {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const stats = useQuery({ queryKey: queryKeys.security.eventStats, queryFn: fetchSecurityEventStats });

  return (
    <SecurityViewsPage
      screen={SCREEN.SECURITY_EVENTS}
      summary={
        <StatsRow
          query={stats}
          labels={{
            newAlerts: t("eventStats.newAlerts"),
            attempts: t("eventStats.attempts"),
            changes: t("eventStats.changes"),
          }}
        />
      }
      views={VIEWS.map((value) => ({ value, label: t(`eventView.${value}`) }))}
      firstView={SECURITY_EVENT_VIEW.ALERTS}
      renderList={(view, { onDone }) => <EventList view={view} onDone={onDone} />}
    />
  );
}
