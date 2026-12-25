import { useId } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { BANK_STATUS, PUBLIC_BANK_STATUS, type PublicBankStatus } from "@shared/constants/bank.const";
import type { PublicBankListQuery } from "@shared/validation/bank.schema";
import { queryKeys } from "../../../api/queryKeys";
import { SearchFilter } from "../../../components/list/filters";
import { ListFrame } from "../../../components/list/ListFrame";
import { useListQuery } from "../../../components/list/useListQuery";
import { PILL_STYLE } from "../../../components/ui/buttonStyles";
import { PageTitle } from "../../../components/ui/PageTitle";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fetchPublicBanks } from "./publicBanks.api";
import { PublicBankCard } from "./PublicBankCard";

/** Na podlozi stranice neizabran izbor je bijel. */
const FILTER_STYLE = `${PILL_STYLE} not-aria-pressed:not-hover:bg-card`;

interface StatusFilterProps {
  value: PublicBankStatus;
  onChange: (status: PublicBankStatus) => void;
}

function StatusFilter({ value, onChange }: StatusFilterProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_BANKS);
  return (
    <div role="group" aria-label={t("status.label")} className="flex flex-wrap gap-2">
      {PUBLIC_BANK_STATUS.map((status) => (
        <button key={status} type="button" aria-pressed={status === value} onClick={() => onChange(status)} className={FILTER_STYLE}>
          {t(`status.${status}`)}
        </button>
      ))}
    </div>
  );
}

/** Javna lista banaka: pretraga po nazivu i izbor statusa; oboje se šalje serveru. */
export function PublicBanksPage() {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_BANKS);
  const titleId = useId();
  const { query, filters, setFilters, setPage } = useListQuery<Pick<PublicBankListQuery, "q" | "status">>();
  const list = useQuery({
    queryKey: queryKeys.banks.publicList(query),
    queryFn: () => fetchPublicBanks(query),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="mx-auto w-full max-w-screen">
      <div className="pt-6 pb-8 @4xl:pt-11">
        <PageTitle id={titleId} title={t("title")} className="leading-tight tracking-tight max-sm:text-4xl sm:text-display" />
        <p className="mt-3.5 max-w-page text-lg text-muted">{t("lead")}</p>
        <div className="mt-7 flex flex-wrap items-end gap-x-6 gap-y-4">
          <div className="w-full max-w-form">
            <SearchFilter placeholder={t("search")} onChange={(q) => setFilters({ q })} />
          </div>
          <StatusFilter value={filters.status ?? BANK_STATUS.ACTIVE} onChange={(status) => setFilters({ status })} />
        </div>
      </div>
      <ListFrame
        query={list}
        onPageChange={setPage}
        emptyText={t(filters.q === undefined ? "empty" : "noResults")}
        footerClassName="pt-4"
      >
        {(banks) => (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(17rem,100%),1fr))] gap-3">
            {banks.map((bank) => (
              <PublicBankCard key={bank.slug} bank={bank} />
            ))}
          </ul>
        )}
      </ListFrame>
    </div>
  );
}
