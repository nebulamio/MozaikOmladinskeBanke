import { useTranslation } from "react-i18next";
import { NOTIFICATION_EMAIL_STATUS } from "@shared/constants/notification.const";
import type { NotificationEmailListQuery } from "@shared/validation/notification.schema";
import { DateRangeFilter } from "../../../components/list/DateRangeFilter";
import { FilterBar, SearchFilter, SelectFilter } from "../../../components/list/filters";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ActionFilter } from "./ActionFilter";

export type LogListFilters = Omit<NotificationEmailListQuery, "page" | "pageSize">;

const STATUSES = Object.values(NOTIFICATION_EMAIL_STATUS);

interface LogFiltersProps {
  filters: Partial<LogListFilters>;
  onChange: (changed: Partial<LogListFilters>) => void;
}

export function LogFilters({ filters, onChange }: LogFiltersProps) {
  const { t } = useTranslation(I18N_NAMESPACE.NOTIFICATIONS);
  return (
    <FilterBar>
      <SearchFilter placeholder={t("filter.searchPerson")} onChange={(q) => onChange({ q })} />
      <ActionFilter value={filters.action} onChange={(action) => onChange({ action })} />
      <SelectFilter
        label={t("field.status")}
        emptyLabel={t("filter.allStatuses")}
        options={STATUSES.map((status) => ({ value: status, label: t(`status.${status}`) }))}
        value={filters.status}
        onChange={(value) => onChange({ status: STATUSES.find((status) => status === value) })}
      />
      <DateRangeFilter
        label={t("field.createdAt")}
        from={filters.createdFrom}
        to={filters.createdTo}
        onChange={({ from, to }) => onChange({ createdFrom: from, createdTo: to })}
      />
    </FilterBar>
  );
}
