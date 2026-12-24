import { useTranslation } from "react-i18next";
import {
  eventTypesOf,
  SECURITY_EVENT_STATUS,
  SECURITY_EVENT_VIEW,
  type SecurityEventView,
} from "@shared/constants/securityEvent.const";
import type { SecurityEventListQuery } from "@shared/validation/security.schema";
import { DateRangeFilter } from "../../../components/list/DateRangeFilter";
import { FilterBar, SearchFilter, SelectFilter } from "../../../components/list/filters";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

export type EventListFilters = Omit<SecurityEventListQuery, "view" | "page" | "pageSize">;

const STATUSES = Object.values(SECURITY_EVENT_STATUS);

interface EventFiltersProps {
  view: SecurityEventView;
  filters: Partial<EventListFilters>;
  onChange: (changed: Partial<EventListFilters>) => void;
}

export function EventFilters({ view, filters, onChange }: EventFiltersProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const types = eventTypesOf(view);
  return (
    <FilterBar>
      <SearchFilter placeholder={t("filter.searchEvent")} onChange={(q) => onChange({ q })} />
      <SelectFilter
        label={t("field.event")}
        emptyLabel={t("filter.allTypes")}
        options={types.map((type) => ({ value: type, label: t(`eventType.${type}`) }))}
        value={filters.type}
        onChange={(value) => onChange({ type: types.find((type) => type === value) })}
      />
      {view === SECURITY_EVENT_VIEW.ALERTS && (
        <SelectFilter
          label={t("field.status")}
          emptyLabel={t("filter.allStatuses")}
          options={STATUSES.map((status) => ({ value: status, label: t(`eventStatus.${status}`) }))}
          value={filters.status}
          onChange={(value) => onChange({ status: STATUSES.find((status) => status === value) })}
        />
      )}
      <DateRangeFilter
        label={t("field.time")}
        from={filters.createdFrom}
        to={filters.createdTo}
        onChange={({ from, to }) => onChange({ createdFrom: from, createdTo: to })}
      />
    </FilterBar>
  );
}
