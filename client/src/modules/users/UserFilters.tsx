import { useTranslation } from "react-i18next";
import { ACCOUNT_STATE } from "@shared/constants/user.const";
import type { UserListQuery } from "@shared/validation/access.schema";
import { DateRangeFilter, FilterBar, SearchFilter, SelectFilter } from "../../components/list/filters";
import { ListAlert } from "../../components/list/ListAlert";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { usePackageOptions } from "../access/usePackageOptions";

export type UserListFilters = Omit<UserListQuery, "page" | "pageSize">;

const ACCOUNT_STATES = Object.values(ACCOUNT_STATE);

interface UserFiltersProps {
  filters: Partial<UserListFilters>;
  onChange: (changed: Partial<UserListFilters>) => void;
}

export function UserFilters({ filters, onChange }: UserFiltersProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USERS);
  const { data: packages = [], error } = usePackageOptions();

  return (
    <>
      <FilterBar>
        <SearchFilter placeholder={t("filter.search")} onChange={(q) => onChange({ q })} />
        <SelectFilter
          label={t("field.state")}
          emptyLabel={t("filter.allStates")}
          options={ACCOUNT_STATES.map((state) => ({ value: state, label: t(`state.${state}`) }))}
          value={filters.state}
          onChange={(value) => onChange({ state: ACCOUNT_STATES.find((state) => state === value) })}
        />
        <SelectFilter
          label={t("filter.package")}
          emptyLabel={t("filter.allPackages")}
          options={packages.map(({ id, name }) => ({ value: String(id), label: name }))}
          value={filters.packageId?.toString()}
          onChange={(value) => onChange({ packageId: value === undefined ? undefined : Number(value) })}
        />
        <DateRangeFilter
          label={t("field.createdAt")}
          from={filters.registeredFrom}
          to={filters.registeredTo}
          onChange={({ from, to }) => onChange({ registeredFrom: from, registeredTo: to })}
        />
      </FilterBar>
      <ListAlert error={error} />
    </>
  );
}
