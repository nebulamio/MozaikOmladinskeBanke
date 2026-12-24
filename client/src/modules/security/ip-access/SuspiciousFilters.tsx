import { useTranslation } from "react-i18next";
import { FAILED_ATTEMPT_TYPES, SUSPICIOUS_ADDRESS_STATUS } from "@shared/constants/ipAccess.const";
import type { SuspiciousAddressListQuery } from "@shared/validation/security.schema";
import { DateRangeFilter } from "../../../components/list/DateRangeFilter";
import { FilterBar, SearchFilter, SelectFilter } from "../../../components/list/filters";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

export type SuspiciousListFilters = Omit<SuspiciousAddressListQuery, "page" | "pageSize">;

const STATUSES = Object.values(SUSPICIOUS_ADDRESS_STATUS);

interface SuspiciousFiltersProps {
  filters: Partial<SuspiciousListFilters>;
  onChange: (changed: Partial<SuspiciousListFilters>) => void;
}

export function SuspiciousFilters({ filters, onChange }: SuspiciousFiltersProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  return (
    <FilterBar>
      <SearchFilter placeholder={t("filter.searchAddress")} onChange={(q) => onChange({ q })} />
      <SelectFilter
        label={t("field.attempts")}
        emptyLabel={t("filter.allAttempts")}
        options={FAILED_ATTEMPT_TYPES.map((type) => ({ value: type, label: t(`attempts.${type}`) }))}
        value={filters.type}
        onChange={(value) => onChange({ type: FAILED_ATTEMPT_TYPES.find((type) => type === value) })}
      />
      <SelectFilter
        label={t("field.status")}
        emptyLabel={t("filter.allStatuses")}
        options={STATUSES.map((status) => ({ value: status, label: t(`addressStatus.${status}`) }))}
        value={filters.status}
        onChange={(value) => onChange({ status: STATUSES.find((status) => status === value) })}
      />
      <DateRangeFilter
        label={t("field.lastAttempt")}
        from={filters.lastFrom}
        to={filters.lastTo}
        onChange={({ from, to }) => onChange({ lastFrom: from, lastTo: to })}
      />
    </FilterBar>
  );
}
