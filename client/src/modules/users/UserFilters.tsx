import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ACCOUNT_STATE, GENDER } from "@shared/constants/user.const";
import type { UserListQuery } from "@shared/validation/user.schema";
import { DateRangeFilter, FilterBar, SearchFilter, SelectFilter } from "../../components/list/filters";
import { ListAlert } from "../../components/list/ListAlert";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { usePackageOptions } from "../access/usePackageOptions";
import { getYearOptions } from "../auth/components/BirthDateSelects";

export type UserListFilters = Omit<UserListQuery, "page" | "pageSize">;

const ACCOUNT_STATES = Object.values(ACCOUNT_STATE);
const GENDERS = Object.values(GENDER);

const toYear = (value: string | undefined) => (value === undefined ? undefined : Number(value));

interface UserFiltersProps {
  filters: Partial<UserListFilters>;
  onChange: (changed: Partial<UserListFilters>) => void;
  /** Glavna radnja ekrana. */
  action?: ReactNode;
}

export function UserFilters({ filters, onChange, action }: UserFiltersProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USERS);
  const { data: packages = [], error } = usePackageOptions();
  const years = getYearOptions();
  const { birthYearFrom, birthYearTo } = filters;
  const isYearReversed = birthYearFrom !== undefined && birthYearTo !== undefined && birthYearFrom > birthYearTo;

  return (
    <>
      <FilterBar action={action}>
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
        <SelectFilter
          label={t("field.gender")}
          emptyLabel={t("filter.allGenders")}
          options={GENDERS.map((gender) => ({ value: gender, label: t(`gender.${gender}`) }))}
          value={filters.gender}
          onChange={(value) => onChange({ gender: GENDERS.find((gender) => gender === value) })}
        />
        <SelectFilter
          label={t("filter.birthYearFrom")}
          emptyLabel={t("filter.birthYearFrom")}
          options={years.map(({ value }) => ({ value, label: t("filter.birthYearFromValue", { year: value }) }))}
          value={birthYearFrom?.toString()}
          onChange={(value) => onChange({ birthYearFrom: toYear(value) })}
        />
        <SelectFilter
          label={t("filter.birthYearTo")}
          emptyLabel={t("filter.birthYearTo")}
          options={years.map(({ value }) => ({ value, label: t("filter.birthYearToValue", { year: value }) }))}
          value={birthYearTo?.toString()}
          onChange={(value) => onChange({ birthYearTo: toYear(value) })}
        />
        <DateRangeFilter
          label={t("field.createdAt")}
          from={filters.registeredFrom}
          to={filters.registeredTo}
          onChange={({ from, to }) => onChange({ registeredFrom: from, registeredTo: to })}
        />
        <DateRangeFilter
          label={t("field.lastLoginAt")}
          from={filters.lastLoginFrom}
          to={filters.lastLoginTo}
          onChange={({ from, to }) => onChange({ lastLoginFrom: from, lastLoginTo: to })}
        />
      </FilterBar>
      {isYearReversed && (
        <p role="alert" className="px-3.5 pt-2.5 text-hint font-medium text-danger">
          {t("filter.birthYearReversed")}
        </p>
      )}
      <ListAlert error={error} />
    </>
  );
}
