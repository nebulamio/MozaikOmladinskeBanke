import { useTranslation } from "react-i18next";
import { IP_BLOCK_SOURCE, IP_BLOCK_TERM } from "@shared/constants/ipAccess.const";
import type { IpBlockListQuery } from "@shared/validation/security.schema";
import { DateRangeFilter } from "../../../components/list/DateRangeFilter";
import { FilterBar, SearchFilter, SelectFilter } from "../../../components/list/filters";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { CreateButton } from "../../../components/ui/CreateButton";

export type BlockListFilters = Omit<IpBlockListQuery, "page" | "pageSize">;

const SOURCES = Object.values(IP_BLOCK_SOURCE);
const TERMS = Object.values(IP_BLOCK_TERM);

interface BlockFiltersProps {
  filters: Partial<BlockListFilters>;
  onChange: (changed: Partial<BlockListFilters>) => void;
  /** Izostavljeno bez prava na izmjenu. */
  onCreate: (() => void) | undefined;
}

export function BlockFilters({ filters, onChange, onCreate }: BlockFiltersProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  return (
    <FilterBar action={onCreate && <CreateButton label={t("block.create")} onClick={onCreate} />}>
      <SearchFilter placeholder={t("filter.searchBlock")} onChange={(q) => onChange({ q })} />
      <SelectFilter
        label={t("field.source")}
        emptyLabel={t("filter.allSources")}
        options={SOURCES.map((source) => ({ value: source, label: t(`source.${source}`) }))}
        value={filters.source}
        onChange={(value) => onChange({ source: SOURCES.find((source) => source === value) })}
      />
      <SelectFilter
        label={t("field.expiresAt")}
        emptyLabel={t("filter.allTerms")}
        options={TERMS.map((term) => ({ value: term, label: t(`term.${term}`) }))}
        value={filters.term}
        onChange={(value) => onChange({ term: TERMS.find((term) => term === value) })}
      />
      <DateRangeFilter
        label={t("field.blockedAt")}
        from={filters.createdFrom}
        to={filters.createdTo}
        onChange={({ from, to }) => onChange({ createdFrom: from, createdTo: to })}
      />
    </FilterBar>
  );
}
