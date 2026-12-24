import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { queryKeys } from "../../api/queryKeys";
import { StatsRow } from "../../components/ui/StatsRow";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { fetchTicketStats } from "./support.api";

/** Brojevi iznad liste; ne zavise od filtera. */
export function SupportStats() {
  const { t } = useTranslation(I18N_NAMESPACE.SUPPORT);
  const query = useQuery({ queryKey: queryKeys.support.stats, queryFn: fetchTicketStats });
  return (
    <StatsRow
      query={query}
      labels={{
        open: t("stats.open"),
        openAssignedToMe: t("stats.mine"),
        openUnassigned: t("stats.unassigned"),
        resolved: t("stats.resolved"),
      }}
    />
  );
}
