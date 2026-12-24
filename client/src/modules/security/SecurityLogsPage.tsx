import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { ActivityListItem } from "@shared/api/securityContract";
import { ACTIVITY_ACTION } from "@shared/constants/activityLog.const";
import { SECURITY_STATS_DAYS } from "@shared/constants/securityEvent.const";
import type { ActivityListQuery } from "@shared/validation/security.schema";
import { queryKeys } from "../../api/queryKeys";
import type { Column } from "../../components/list/DataTable";
import { DateRangeFilter } from "../../components/list/DateRangeFilter";
import { FilterBar, SearchFilter, SelectFilter } from "../../components/list/filters";
import { ListView } from "../../components/list/ListView";
import { useListQuery } from "../../components/list/useListQuery";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { firstDayOfPeriod } from "../../i18n/period";
import { PersonCell } from "../access/PersonCell";
import { ScreenPage } from "../access/ScreenPage";
import { useScreenTexts } from "../access/useScreenTexts";
import { LocationCell, TimeCell } from "./components/cells";
import { StatsRow } from "../../components/ui/StatsRow";
import { fetchActivity, fetchActivityStats } from "./security.api";

type LogFilters = Omit<ActivityListQuery, "page" | "pageSize">;

const ACTIONS = Object.values(ACTIVITY_ACTION);

export function SecurityLogsPage() {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const { title } = useScreenTexts(SCREEN.SECURITY_LOGS);
  const { query, filters, setFilters, setPage } = useListQuery<LogFilters>({
    createdFrom: firstDayOfPeriod(SECURITY_STATS_DAYS),
  });
  const { q, createdFrom, createdTo } = filters;
  const statsQuery = { q, createdFrom, createdTo };
  const activity = useQuery({
    queryKey: queryKeys.security.activity(query),
    queryFn: () => fetchActivity(query),
    placeholderData: keepPreviousData,
  });
  const stats = useQuery({
    queryKey: queryKeys.security.activityStats(statsQuery),
    queryFn: () => fetchActivityStats(statsQuery),
    placeholderData: keepPreviousData,
  });

  const columns: readonly Column<ActivityListItem>[] = [
    { key: "person", header: t("field.person"), cell: ({ person }) => <PersonCell person={person} /> },
    { key: "action", header: t("field.action"), cell: ({ action }) => t(`activityAction.${action}`) },
    { key: "address", header: t("field.address"), cell: (item) => <LocationCell {...item} /> },
    { key: "time", header: t("field.time"), cell: ({ createdAt }) => <TimeCell at={createdAt} /> },
  ];

  return (
    <ScreenPage
      screen={SCREEN.SECURITY_LOGS}
      summary={
        <StatsRow
          query={stats}
          labels={{
            signIns: t("activityStats.signIns"),
            registrations: t("activityStats.registrations"),
            signOuts: t("activityStats.signOuts"),
            uniquePeople: t("activityStats.uniquePeople"),
          }}
        />
      }
    >
      <FilterBar>
        <SearchFilter placeholder={t("filter.searchPerson")} onChange={(text) => setFilters({ q: text })} />
        <SelectFilter
          label={t("field.action")}
          emptyLabel={t("filter.allActions")}
          options={ACTIONS.map((action) => ({ value: action, label: t(`activityAction.${action}`) }))}
          value={filters.action}
          onChange={(value) => setFilters({ action: ACTIONS.find((action) => action === value) })}
        />
        <DateRangeFilter
          label={t("field.time")}
          from={createdFrom}
          to={createdTo}
          onChange={({ from, to }) => setFilters({ createdFrom: from, createdTo: to })}
        />
      </FilterBar>
      <ListView caption={title} query={activity} columns={columns} rowKey={({ id }) => id} onPageChange={setPage} />
    </ScreenPage>
  );
}
