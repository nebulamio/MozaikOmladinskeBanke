import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION, SCREEN } from "@shared/access/catalog";
import type { BankListItem } from "@shared/api/bankContract";
import { BANK_STATUS } from "@shared/constants/bank.const";
import type { BankListQuery } from "@shared/validation/bank.schema";
import { queryKeys } from "../../api/queryKeys";
import type { Column } from "../../components/list/DataTable";
import { FilterBar, SearchFilter, SelectFilter } from "../../components/list/filters";
import { ListView } from "../../components/list/ListView";
import { useListQuery } from "../../components/list/useListQuery";
import { BUTTON_STYLE, ICON_BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { EyeIcon, PencilIcon, PlusIcon } from "../../components/ui/icons";
import { Tag } from "../../components/ui/Tag";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { ScreenPage } from "../access/ScreenPage";
import { useCan } from "../access/useMyAccess";
import { useScreenTexts } from "../access/useScreenTexts";
import { fetchBanks } from "./banks.api";
import { BankDialogs, type OpenBankDialog } from "./components/BankDialogs";
import { BankStatusTag } from "./components/BankStatusTag";

const BANK_STATUSES = Object.values(BANK_STATUS);

export function BanksPage() {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const { title } = useScreenTexts(SCREEN.BANKS);
  const canCreate = useCan(ACTION.BANKS_CREATE);
  const canEdit = useCan(ACTION.BANKS_EDIT);
  const [dialog, setDialog] = useState<OpenBankDialog | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const { query, filters, setFilters, setPage } = useListQuery<Pick<BankListQuery, "q" | "status">>();
  const list = useQuery({
    queryKey: queryKeys.banks.list(query),
    queryFn: () => fetchBanks(query),
    placeholderData: keepPreviousData,
  });

  function openDialog(next: OpenBankDialog): void {
    setMessage(null);
    setDialog(next);
  }

  const columns: Column<BankListItem>[] = [
    {
      key: "name",
      header: t("field.name"),
      cell: ({ place, code, municipalityType }) => (
        <div className="min-w-0">
          <p className="font-semibold wrap-anywhere">{t("name", { place })}</p>
          <p className="text-hint text-muted">
            {[code, t(`municipalityType.${municipalityType}`)].filter(Boolean).join(" · ")}
          </p>
        </div>
      ),
    },
    { key: "status", header: t("field.status"), cell: ({ status }) => <BankStatusTag status={status} /> },
    {
      key: "years",
      header: t("field.years"),
      cell: ({ years }) => (
        <ul className="flex flex-wrap gap-1.5">
          {years.map((year) => (
            <li key={year}>
              <Tag tone="neutral">{year}</Tag>
            </li>
          ))}
        </ul>
      ),
    },
    {
      key: "operations",
      header: t("field.operations"),
      isActions: true,
      cell: (bank) => (
        <button
          type="button"
          onClick={() => openDialog({ kind: canEdit ? "edit" : "view", bank })}
          aria-label={t(canEdit ? "button.edit" : "button.view", { name: t("name", { place: bank.place }) })}
          className={ICON_BUTTON_STYLE}
        >
          {canEdit ? <PencilIcon /> : <EyeIcon />}
        </button>
      ),
    },
  ];

  return (
    <ScreenPage screen={SCREEN.BANKS} successMessage={message}>
      <FilterBar
        action={
          canCreate && (
            <button type="button" onClick={() => openDialog({ kind: "create" })} className={BUTTON_STYLE.primary}>
              <PlusIcon className="size-4" />
              {t("button.create")}
            </button>
          )
        }
      >
        <SearchFilter placeholder={t("filter.search")} onChange={(q) => setFilters({ q })} />
        <SelectFilter
          label={t("field.status")}
          emptyLabel={t("filter.allStatuses")}
          options={BANK_STATUSES.map((status) => ({ value: status, label: t(`status.${status}`) }))}
          value={filters.status}
          onChange={(value) => setFilters({ status: BANK_STATUSES.find((status) => status === value) })}
        />
      </FilterBar>
      <ListView caption={title} query={list} columns={columns} rowKey={({ id }) => id} onPageChange={setPage} />
      {dialog && (
        <BankDialogs
          open={dialog}
          onClose={() => setDialog(null)}
          onDone={(done) => {
            // Zahtjev može završiti i kad je njegov dijalog već zatvoren; tada drugi dijalog ostaje otvoren.
            setDialog((current) => (current === dialog ? null : current));
            setMessage(done);
          }}
        />
      )}
    </ScreenPage>
  );
}
