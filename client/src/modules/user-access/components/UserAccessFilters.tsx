import { useTranslation } from "react-i18next";
import { NO_PACKAGE } from "@shared/constants/package.const";
import type { UserAccessListQuery } from "@shared/validation/access.schema";
import { FilterBar, SearchFilter, SelectFilter } from "../../../components/list/filters";
import { ListAlert } from "../../../components/list/ListAlert";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { usePackageOptions } from "../../access/usePackageOptions";

export type UserAccessListFilters = Omit<UserAccessListQuery, "page" | "pageSize">;

interface UserAccessFiltersProps {
  filters: Partial<UserAccessListFilters>;
  onChange: (changed: Partial<UserAccessListFilters>) => void;
}

export function UserAccessFilters({ filters, onChange }: UserAccessFiltersProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USER_ACCESS);
  const { t: tCommon } = useTranslation();
  const { data: packages = [], error } = usePackageOptions();

  return (
    <>
      <FilterBar>
        <SearchFilter placeholder={t("filter.search")} onChange={(q) => onChange({ q })} />
        <SelectFilter
          label={t("filter.package")}
          isWide
          emptyLabel={t("filter.allPackages")}
          options={[
            { value: NO_PACKAGE, label: tCommon("list.noPackage") },
            ...packages.map(({ id, name }) => ({ value: String(id), label: name })),
          ]}
          value={filters.package?.toString()}
          onChange={(value) => onChange({ package: value === undefined || value === NO_PACKAGE ? value : Number(value) })}
        />
      </FilterBar>
      <ListAlert error={error} />
    </>
  );
}
