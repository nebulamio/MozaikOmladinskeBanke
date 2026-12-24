import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ACCOUNT_STATE, GENDER } from "@shared/constants/user.const";
import type { UserListQuery } from "@shared/validation/user.schema";
import { DateRangeFilter } from "../../components/list/DateRangeFilter";
import { FilterBar, SearchFilter, SelectFilter } from "../../components/list/filters";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { BirthRangeFilter } from "./BirthRangeFilter";

export type UserListFilters = Omit<UserListQuery, "page" | "pageSize">;

const ACCOUNT_STATES = Object.values(ACCOUNT_STATE);
const GENDERS = Object.values(GENDER);

interface UserFiltersProps {
  filters: Partial<UserListFilters>;
  onChange: (changed: Partial<UserListFilters>) => void;
  /** Glavna radnja ekrana. */
  action?: ReactNode;
}

export function UserFilters({ filters, onChange, action }: UserFiltersProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USERS);

  return (
    <FilterBar action={action}>
      <SearchFilter placeholder={t("filter.search")} onChange={(q) => onChange({ q })} />
      <SelectFilter
        label={t("field.state")}
        emptyLabel={t("filter.allStates")}
        options={ACCOUNT_STATES.map((state) => ({
          value: state,
          label: t(`state.${state}`),
        }))}
        value={filters.state}
        onChange={(value) => onChange({ state: ACCOUNT_STATES.find((state) => state === value) })}
      />
      <SelectFilter
        label={t("field.gender")}
        emptyLabel={t("filter.allGenders")}
        options={GENDERS.map((gender) => ({
          value: gender,
          label: t(`gender.${gender}`),
        }))}
        value={filters.gender}
        onChange={(value) => onChange({ gender: GENDERS.find((gender) => gender === value) })}
      />
      <BirthRangeFilter
        label={t("field.birthDate")}
        onChange={({ from, to }) => onChange({ bornFrom: from, bornTo: to })}
      />
      <DateRangeFilter
        label={t("field.createdAt")}
        from={filters.registeredFrom}
        to={filters.registeredTo}
        onChange={({ from, to }) => onChange({ registeredFrom: from, registeredTo: to })}
      />
    </FilterBar>
  );
}
