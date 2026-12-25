import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION } from "@shared/access/catalog";
import type { RejectedCountry } from "@shared/api/securityContract";
import type { RejectedCountryListQuery } from "@shared/validation/security.schema";
import { queryKeys } from "../../../api/queryKeys";
import type { Column } from "../../../components/list/DataTable";
import { DateRangeFilter } from "../../../components/list/DateRangeFilter";
import { FilterBar, SearchFilter } from "../../../components/list/filters";
import { ListView } from "../../../components/list/ListView";
import { useListQuery } from "../../../components/list/useListQuery";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { CheckIcon } from "../../../components/ui/icons";
import { countryLabel } from "../../../i18n/countryLabel";
import { formatCount } from "../../../i18n/formatAmount";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useCan } from "../../access/useMyAccess";
import { StackedCell, TimeCell } from "../components/cells";
import { RowButton } from "../components/RowButton";
import { allowCountry, fetchRejectedCountries } from "../security.api";
import type { SecurityListProps } from "../useSecurityDone";

type RejectedCountryFilters = Omit<RejectedCountryListQuery, "page" | "pageSize">;

/** Zemlje iz kojih je neko pokušao pristupiti, s najviše pokušaja prvo; odavde se mogu dozvoliti. */
export function RejectedCountryList({ onDone, onStart }: SecurityListProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const canEdit = useCan(ACTION.SECURITY_RESTRICTIONS_EDIT);
  const { query, filters, setFilters, setPage } = useListQuery<RejectedCountryFilters>();
  const [allowed, setAllowed] = useState<string | null>(null);
  const countries = useQuery({
    queryKey: queryKeys.security.rejectedCountries(query),
    queryFn: () => fetchRejectedCountries(query),
    placeholderData: keepPreviousData,
  });

  const columns: readonly Column<RejectedCountry>[] = [
    {
      key: "country",
      header: t("field.country"),
      cell: ({ code }) => <StackedCell isStrong title={countryLabel(code)} notes={[code]} />,
    },
    { key: "attempts", header: t("field.rejectedVisits"), cell: ({ attempts }) => formatCount(attempts) },
    { key: "lastAt", header: t("field.lastRejection"), cell: ({ lastAt }) => <TimeCell at={lastAt} /> },
    {
      key: "operations",
      header: t("field.operations"),
      isActions: true,
      cell: ({ code }) =>
        canEdit && (
          <RowButton
            label={t("country.allowItem", { country: countryLabel(code) })}
            onClick={() => {
              onStart();
              setAllowed(code);
            }}
          >
            <CheckIcon />
          </RowButton>
        ),
    },
  ];

  return (
    <>
      <FilterBar>
        <SearchFilter placeholder={t("filter.searchCountry")} onChange={(q) => setFilters({ q })} />
        <DateRangeFilter
          label={t("field.lastRejection")}
          from={filters.lastFrom}
          to={filters.lastTo}
          onChange={({ from, to }) => setFilters({ lastFrom: from, lastTo: to })}
        />
      </FilterBar>
      <ListView
        caption={t("restrictionView.rejected")}
        query={countries}
        columns={columns}
        rowKey={({ code }) => code}
        onPageChange={setPage}
      />
      {allowed && (
        <ConfirmDialog
          title={t("country.create")}
          text={t("country.allowText", { country: countryLabel(allowed) })}
          confirmLabel={t("country.allow")}
          onConfirm={() => allowCountry({ code: allowed })}
          onDone={() => {
            setAllowed(null);
            onDone(t("country.allowed", { country: countryLabel(allowed) }));
          }}
          onClose={() => setAllowed(null)}
        />
      )}
    </>
  );
}
