import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION } from "@shared/access/catalog";
import type { AllowedCountryListItem } from "@shared/api/securityContract";
import { ALWAYS_ALLOWED_COUNTRY } from "@shared/constants/country.const";
import { queryKeys } from "../../../api/queryKeys";
import type { Column } from "../../../components/list/DataTable";
import { ListView } from "../../../components/list/ListView";
import { useListQuery } from "../../../components/list/useListQuery";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { TrashIcon } from "../../../components/ui/icons";
import { countryLabel } from "../../../i18n/countryLabel";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useCan } from "../../access/useMyAccess";
import { AddedFilters, type AddedListFilters } from "../components/AddedFilters";
import { AddedCell, StackedCell } from "../components/cells";
import { CreateButton } from "../../../components/ui/CreateButton";
import { RowButton } from "../components/RowButton";
import { deleteAllowedCountry, fetchAllowedCountries } from "../security.api";
import { useOwnLocation } from "../useOwnLocation";
import type { SecurityListProps } from "../useSecurityDone";
import { AllowCountryDialog } from "./AllowCountryDialog";

export function AllowedCountryList({ onDone, onStart }: SecurityListProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const canEdit = useCan(ACTION.SECURITY_RESTRICTIONS_EDIT);
  const { countryCode: ownCountry } = useOwnLocation();
  const { query, filters, setFilters, setPage } = useListQuery<AddedListFilters>();
  const [isAdding, setIsAdding] = useState(false);
  const [removed, setRemoved] = useState<AllowedCountryListItem | null>(null);
  const countries = useQuery({
    queryKey: queryKeys.security.allowedCountries(query),
    queryFn: () => fetchAllowedCountries(query),
    placeholderData: keepPreviousData,
  });

  const columns: readonly Column<AllowedCountryListItem>[] = [
    {
      key: "country",
      header: t("field.country"),
      cell: ({ code }) => <StackedCell isStrong title={countryLabel(code)} notes={[code]} />,
    },
    {
      key: "createdAt",
      header: t("field.addedAt"),
      cell: (country) => <AddedCell item={country} systemLabel={t("initialList")} />,
    },
    {
      key: "operations",
      header: t("field.operations"),
      isActions: true,
      // Ista pravila ima i server: ove dvije zemlje se ne mogu ukloniti.
      cell: (country) =>
        canEdit &&
        country.code !== ALWAYS_ALLOWED_COUNTRY &&
        country.code !== ownCountry && (
          <RowButton
            label={t("country.removeItem", { country: countryLabel(country.code) })}
            onClick={() => {
              onStart();
              setRemoved(country);
            }}
          >
            <TrashIcon />
          </RowButton>
        ),
    },
  ];

  function startAdding(): void {
    onStart();
    setIsAdding(true);
  }

  return (
    <>
      <AddedFilters
        searchPlaceholder={t("filter.searchCountry")}
        filters={filters}
        onChange={setFilters}
        action={canEdit && <CreateButton label={t("country.create")} onClick={startAdding} />}
      />
      <ListView
        caption={t("restrictionView.countries")}
        query={countries}
        columns={columns}
        rowKey={({ id }) => id}
        onPageChange={setPage}
      />
      {isAdding && (
        <AllowCountryDialog
          onSaved={(code) => {
            setIsAdding(false);
            onDone(t("country.allowed", { country: countryLabel(code) }));
          }}
          onClose={() => setIsAdding(false)}
        />
      )}
      {removed && (
        <ConfirmDialog
          title={t("country.remove")}
          text={t("country.removeText", { country: countryLabel(removed.code) })}
          confirmLabel={t("country.remove")}
          isDangerous
          onConfirm={() => deleteAllowedCountry(removed.id)}
          onDone={() => {
            setRemoved(null);
            onDone(t("country.removed", { country: countryLabel(removed.code) }));
          }}
          onClose={() => setRemoved(null)}
        />
      )}
    </>
  );
}
