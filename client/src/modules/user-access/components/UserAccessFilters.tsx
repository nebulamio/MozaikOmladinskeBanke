import { useTranslation } from "react-i18next";
import type { UserAccessListQuery } from "@shared/validation/access.schema";
import { getApiErrorMessage } from "../../../api/getApiErrorMessage";
import { FilterBar, SearchFilter, SelectFilter } from "../../../components/list/filters";
import { Alert } from "../../../components/ui/Alert";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { usePackageOptions } from "../../access/usePackageOptions";

export type UserAccessListFilters = Omit<UserAccessListQuery, "page" | "pageSize">;

interface UserAccessFiltersProps {
  filters: Partial<UserAccessListFilters>;
  onChange: (changed: Partial<UserAccessListFilters>) => void;
}

export function UserAccessFilters({ filters, onChange }: UserAccessFiltersProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USER_ACCESS);
  const { data: packages = [], error } = usePackageOptions();

  return (
    <>
      <FilterBar>
        <SearchFilter onChange={(q) => onChange({ q })} />
        <SelectFilter
          label={t("filter.package")}
          options={packages.map(({ id, name }) => ({ value: String(id), label: name }))}
          value={filters.packageId?.toString()}
          onChange={(value) => onChange({ packageId: value === undefined ? undefined : Number(value) })}
        />
      </FilterBar>
      <Alert tone="error">{error && getApiErrorMessage(error)}</Alert>
    </>
  );
}
