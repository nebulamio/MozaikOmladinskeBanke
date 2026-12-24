import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { queryKeys } from "../../api/queryKeys";
import { LoadError } from "../../components/ui/LoadError";
import { StatCard } from "../../components/ui/StatCard";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { fetchTicketStats } from "./support.api";

/** Brojevi iznad liste; ne zavise od filtera. */
export function SupportStats() {
  const { t } = useTranslation(I18N_NAMESPACE.SUPPORT);
  const { data: stats, error, refetch } = useQuery({ queryKey: queryKeys.support.stats, queryFn: fetchTicketStats });

  if (!stats) return error ? <LoadError error={error} onRetry={() => void refetch()} /> : null;
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard label={t("stats.open")} value={stats.open} />
      <StatCard label={t("stats.mine")} value={stats.openAssignedToMe} />
      <StatCard label={t("stats.unassigned")} value={stats.openUnassigned} />
      <StatCard label={t("stats.resolved")} value={stats.resolved} />
    </dl>
  );
}
