import { useTranslation } from "react-i18next";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { GRANT_TYPE, type GrantType } from "@shared/constants/bank.const";
import { CALL_STATUS, PUBLIC_CALLS_PAGE_SIZE } from "@shared/constants/call.const";
import type { PublicCallListQuery } from "@shared/validation/callQuery.schema";
import { queryKeys } from "../../../api/queryKeys";
import { ListFrame } from "../../../components/list/ListFrame";
import { useListQuery } from "../../../components/list/useListQuery";
import { PILL_STYLE } from "../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fetchPublicCalls } from "../calls.api";
import { CallSection } from "./CallSection";
import { ClosedCallRow } from "./ClosedCallRow";

type ClosedFilters = Pick<PublicCallListQuery, "grantType">;

/** Na podlozi dijela neizabran izbor je bijel. */
const FILTER_STYLE = `${PILL_STYLE} not-aria-pressed:not-hover:bg-card`;

interface GrantTypeFilterProps {
  /** Prazno: sve vrste. */
  value: GrantType | undefined;
  onChange: (grantType: GrantType | undefined) => void;
}

function GrantTypeFilter({ value, onChange }: GrantTypeFilterProps) {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_LIST);
  return (
    <div role="group" aria-label={t("filter.label")} className="flex flex-wrap gap-2">
      <button type="button" aria-pressed={value === undefined} onClick={() => onChange(undefined)} className={FILTER_STYLE}>
        {t("filter.all")}
      </button>
      {Object.values(GRANT_TYPE).map((grantType) => (
        <button
          key={grantType}
          type="button"
          aria-pressed={value === grantType}
          onClick={() => onChange(grantType)}
          className={FILTER_STYLE}
        >
          {t(`filter.${grantType}`)}
        </button>
      ))}
    </div>
  );
}

/** Zatvoreni pozivi: filter po vrsti granta i stranice; oboje se šalje serveru. */
export function ClosedCalls({ count }: { count: number }) {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_LIST);
  const { query, filters, setFilters, setPage } = useListQuery<ClosedFilters>();
  const listQuery = { ...query, status: CALL_STATUS.CLOSED, pageSize: PUBLIC_CALLS_PAGE_SIZE };
  const closed = useQuery({
    queryKey: queryKeys.calls.publicList(listQuery),
    queryFn: () => fetchPublicCalls(listQuery),
    placeholderData: keepPreviousData,
  });

  return (
    <CallSection
      status={CALL_STATUS.CLOSED}
      count={count}
      controls={<GrantTypeFilter value={filters.grantType} onChange={(grantType) => setFilters({ grantType })} />}
    >
      <ListFrame query={closed} onPageChange={setPage} emptyText={t("closed.empty")} footerClassName="pt-3">
        {(calls) => (
          <ul className="grid gap-2">
            {calls.map((call) => (
              <li key={call.id}>
                <ClosedCallRow call={call} />
              </li>
            ))}
          </ul>
        )}
      </ListFrame>
    </CallSection>
  );
}
