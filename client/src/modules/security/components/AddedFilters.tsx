import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { AddedListQuery } from "@shared/validation/security.schema";
import { DateRangeFilter } from "../../../components/list/DateRangeFilter";
import { FilterBar, SearchFilter } from "../../../components/list/filters";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

export type AddedListFilters = Omit<AddedListQuery, "page" | "pageSize">;

interface AddedFiltersProps {
  searchPlaceholder: string;
  filters: Partial<AddedListFilters>;
  onChange: (changed: Partial<AddedListFilters>) => void;
  action?: ReactNode;
}

/** Pretraga i datum dodavanja: izuzeci, dozvoljene zemlje i blokirani domeni. */
export function AddedFilters({ searchPlaceholder, filters, onChange, action }: AddedFiltersProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  return (
    <FilterBar action={action}>
      <SearchFilter placeholder={searchPlaceholder} onChange={(q) => onChange({ q })} />
      <DateRangeFilter
        label={t("field.addedAt")}
        from={filters.createdFrom}
        to={filters.createdTo}
        onChange={({ from, to }) => onChange({ createdFrom: from, createdTo: to })}
      />
    </FilterBar>
  );
}
