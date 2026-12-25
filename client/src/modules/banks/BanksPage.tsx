import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION, SCREEN } from "@shared/access/catalog";
import type { BankListItem } from "@shared/api/bankContract";
import { BANK_STATUS, bankPath } from "@shared/constants/bank.const";
import type { BankListQuery } from "@shared/validation/bank.schema";
import { queryKeys } from "../../api/queryKeys";
import type { Column } from "../../components/list/DataTable";
import { FilterBar, SearchFilter, SelectFilter } from "../../components/list/filters";
import { ListView } from "../../components/list/ListView";
import { useListQuery } from "../../components/list/useListQuery";
import { CreateButton } from "../../components/ui/CreateButton";
import { ICON_BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { EyeIcon, LinkIcon, PencilIcon } from "../../components/ui/icons";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { ScreenPage } from "../access/ScreenPage";
import { useCan } from "../access/useMyAccess";
import { useScreenTexts } from "../access/useScreenTexts";
import { TeamPreview } from "./team/components/TeamPreview";
import { currentYear, filterYearOptions, YEAR_PART } from "./bankYears";
import { fetchBanks } from "./banks.api";
import { BankYearButtons } from "./components/BankYearButtons";
import { BankDialogs, type OpenBankDialog } from "./components/BankDialogs";
import { BankStatusTag } from "./components/BankStatusTag";

const BANK_STATUSES = Object.values(BANK_STATUS);

export function BanksPage() {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const { title } = useScreenTexts(SCREEN.BANKS);
  const canCreate = useCan(ACTION.BANKS_CREATE);
  const canEdit = useCan(ACTION.BANKS_EDIT);
  const canAddYear = useCan(ACTION.BANKS_ADD_YEAR);
  const [dialog, setDialog] = useState<OpenBankDialog | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const { query, filters, setFilters, setPage } = useListQuery<Pick<BankListQuery, "q" | "status" | "year">>();
  const list = useQuery({
    queryKey: queryKeys.banks.list(query),
    queryFn: () => fetchBanks(query),
    placeholderData: keepPreviousData,
  });

  /** Bez filtera po godini server vraća tim tekuće godine. */
  const teamYear = filters.year ?? currentYear();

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
      cell: (bank) => (
        <BankYearButtons
          bankName={t("name", { place: bank.place })}
          years={bank.years}
          activeYear={teamYear}
          onOpen={(year) => openDialog({ kind: "year", bank, year })}
          onAdd={canAddYear ? () => openDialog({ kind: "newYear", bank }) : undefined}
        />
      ),
    },
    {
      key: "team",
      header: t("team.members", { year: teamYear }),
      cell: (bank) => (
        <TeamPreview
          bank={bank}
          year={teamYear}
          onOpen={() => openDialog({ kind: "year", bank, year: teamYear, part: YEAR_PART.TEAM })}
        />
      ),
    },
    {
      key: "operations",
      header: t("field.operations"),
      isActions: true,
      cell: (bank) => (
        <div className="flex justify-end">
          <a
            href={bankPath(bank.slug)}
            target="_blank"
            rel="noopener"
            aria-label={t("button.open", { name: t("name", { place: bank.place }) })}
            className={ICON_BUTTON_STYLE}
          >
            <LinkIcon />
          </a>
          <button
            type="button"
            onClick={() => openDialog({ kind: canEdit ? "edit" : "view", bank })}
            aria-label={t(canEdit ? "button.edit" : "button.view", { name: t("name", { place: bank.place }) })}
            className={ICON_BUTTON_STYLE}
          >
            {canEdit ? <PencilIcon /> : <EyeIcon />}
          </button>
        </div>
      ),
    },
  ];

  return (
    <ScreenPage screen={SCREEN.BANKS} successMessage={message}>
      <FilterBar
        action={canCreate && <CreateButton label={t("button.create")} onClick={() => openDialog({ kind: "create" })} />}
      >
        <SearchFilter placeholder={t("filter.search")} onChange={(q) => setFilters({ q })} />
        <SelectFilter
          label={t("field.status")}
          emptyLabel={t("filter.allStatuses")}
          options={BANK_STATUSES.map((status) => ({ value: status, label: t(`status.${status}`) }))}
          value={filters.status}
          onChange={(value) => setFilters({ status: BANK_STATUSES.find((status) => status === value) })}
        />
        <SelectFilter
          label={t("filter.year")}
          emptyLabel={t("filter.allYears")}
          options={filterYearOptions()}
          value={filters.year?.toString()}
          onChange={(value) => setFilters({ year: value === undefined ? undefined : Number(value) })}
        />
      </FilterBar>
      <ListView caption={title} query={list} columns={columns} rowKey={({ id }) => id} onPageChange={setPage} />
      {dialog && (
        <BankDialogs
          open={dialog}
          onOpen={openDialog}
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
