import { useTranslation } from "react-i18next";
import type { NotificationTemplateListQuery } from "@shared/validation/notification.schema";
import { DateRangeFilter } from "../../../components/list/DateRangeFilter";
import { FilterBar, SearchFilter } from "../../../components/list/filters";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ActionFilter } from "./ActionFilter";

export type TemplateListFilters = Omit<NotificationTemplateListQuery, "page" | "pageSize">;

interface TemplateFiltersProps {
  filters: Partial<TemplateListFilters>;
  onChange: (changed: Partial<TemplateListFilters>) => void;
}

export function TemplateFilters({ filters, onChange }: TemplateFiltersProps) {
  const { t } = useTranslation(I18N_NAMESPACE.NOTIFICATIONS);
  return (
    <FilterBar>
      <SearchFilter placeholder={t("filter.searchSubject")} onChange={(q) => onChange({ q })} />
      <ActionFilter value={filters.action} onChange={(action) => onChange({ action })} />
      <DateRangeFilter
        label={t("field.lastChange")}
        from={filters.changedFrom}
        to={filters.changedTo}
        onChange={({ from, to }) => onChange({ changedFrom: from, changedTo: to })}
      />
    </FilterBar>
  );
}
