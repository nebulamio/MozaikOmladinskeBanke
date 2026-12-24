import { useId } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import type { PublicCall } from "@shared/api/callContract";
import type { ListResponse } from "@shared/api/listContract";
import { CALL_STATUS, type CallStatus } from "@shared/constants/call.const";
import { queryKeys } from "../../../api/queryKeys";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fetchPublicCalls, fetchPublicCallStats } from "../calls.api";
import { CallCard } from "./CallCard";
import { CallSection } from "./CallSection";
import { CallsHero } from "./CallsHero";
import { CallsPartners } from "./CallsPartners";
import { ClosedCalls } from "./ClosedCalls";

/** Svi pozivi jednog statusa; otvorenih i zakazanih je malo, pa stižu bez stranica. */
function useCallsWithStatus(status: CallStatus) {
  const query = { status };
  return useQuery({ queryKey: queryKeys.calls.publicList(query), queryFn: () => fetchPublicCalls(query) });
}

/** Otvoreni ili zakazani pozivi; dio bez poziva se ne prikazuje. */
function CardSection({ status, list: { items, total } }: { status: CallStatus; list: ListResponse<PublicCall> }) {
  if (items.length === 0) return null;
  return (
    <CallSection status={status} count={total}>
      <div className="space-y-8">
        {items.map((call) => (
          <CallCard key={call.id} call={call} />
        ))}
      </div>
    </CallSection>
  );
}

/** Javna lista poziva: otvoreni, zakazani i zatvoreni, svaki u svom dijelu. */
export function CallsPage() {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_LIST);
  const titleId = useId();
  const stats = useQuery({ queryKey: queryKeys.calls.publicStats, queryFn: fetchPublicCallStats });
  const open = useCallsWithStatus(CALL_STATUS.OPEN);
  const scheduled = useCallsWithStatus(CALL_STATUS.SCHEDULED);

  function renderSections() {
    if (!stats.data || !open.data || !scheduled.data) {
      const failed = [stats, open, scheduled].filter(({ isError }) => isError);
      const error = failed[0]?.error;
      if (!error) return <LoadingState />;
      return <LoadError error={error} onRetry={() => failed.forEach((query) => void query.refetch())} />;
    }
    const closedCount = stats.data.closed;
    if (open.data.total + scheduled.data.total + closedCount === 0) {
      return <p className="rounded-panel border border-divider bg-card p-6 text-base">{t("empty")}</p>;
    }
    return (
      <>
        <CardSection status={CALL_STATUS.OPEN} list={open.data} />
        <CardSection status={CALL_STATUS.SCHEDULED} list={scheduled.data} />
        {closedCount > 0 && <ClosedCalls count={closedCount} />}
      </>
    );
  }

  return (
    <div className="mx-auto w-full max-w-screen">
      <CallsHero titleId={titleId} stats={stats.data} />
      {renderSections()}
      <CallsPartners />
    </div>
  );
}
