import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { getApiErrorMessage } from "../../../api/getApiErrorMessage";
import { queryKeys } from "../../../api/queryKeys";
import { SearchFilter, SelectFilter } from "../../../components/list/filters";
import { Alert } from "../../../components/ui/Alert";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fullName } from "../../access/fullName";
import { fetchUserAccessList } from "../../user-access/userAccess.api";

interface PersonSourceProps {
  selectedId: number | undefined;
  onSelect: (userId: number | undefined) => void;
}

/** Izbor osobe čiji se pristup kopira: pretraga suzi spisak na prvu stranicu rezultata. */
export function PersonSource({ selectedId, onSelect }: PersonSourceProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PACKAGES);
  const { t: tCommon } = useTranslation();
  const [q, setQ] = useState<string>();
  const query = { q, page: 1 };
  const { data, error } = useQuery({
    queryKey: queryKeys.userAccess.list(query),
    queryFn: () => fetchUserAccessList(query),
    enabled: q !== undefined,
  });

  function changeSearch(text: string | undefined): void {
    setQ(text);
    onSelect(undefined);
  }

  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 font-semibold">{t("form.person")}</legend>
      <div className="flex flex-wrap gap-2.5">
        <SearchFilter placeholder={t("form.personSearch")} onChange={changeSearch} />
        {data && data.total > 0 && (
          <SelectFilter
            label={t("form.personChoice")}
            emptyLabel={t("form.sourceNone")}
            options={data.items.map((person) => ({
              value: String(person.id),
              label: `${fullName(person)} (${person.email})`,
            }))}
            value={selectedId?.toString()}
            onChange={(value) => onSelect(value === undefined ? undefined : Number(value))}
          />
        )}
      </div>
      <p role="status" className="mt-1.5 text-hint text-muted">
        {data && (data.total === 0 ? tCommon("list.empty") : t("form.personFound", { total: data.total, shown: data.items.length }))}
      </p>
      <Alert tone="error">{error && getApiErrorMessage(error)}</Alert>
    </fieldset>
  );
}
