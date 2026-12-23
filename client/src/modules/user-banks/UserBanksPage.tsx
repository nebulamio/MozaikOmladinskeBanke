import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION, SCREEN } from "@shared/access/catalog";
import type { UserBanks } from "@shared/api/userBanksContract";
import type { UserBanksListQuery } from "@shared/validation/userBanks.schema";
import { queryKeys } from "../../api/queryKeys";
import type { Column } from "../../components/list/DataTable";
import { FilterBar, SearchFilter, SelectFilter } from "../../components/list/filters";
import { ListAlert } from "../../components/list/ListAlert";
import { ListView } from "../../components/list/ListView";
import { useListQuery } from "../../components/list/useListQuery";
import { ICON_BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { PencilIcon } from "../../components/ui/icons";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { fullName } from "../access/fullName";
import { PersonCell } from "../access/PersonCell";
import { ScreenPage } from "../access/ScreenPage";
import { useCan } from "../access/useMyAccess";
import { useScreenTexts } from "../access/useScreenTexts";
import { currentYear, filterYearOptions } from "../banks/bankYears";
import { useBankOptions } from "../banks/team/useBankTeam";
import { EditUserBanksDialog } from "./components/EditUserBanksDialog";
import { TeamBanks } from "./components/TeamBanks";
import { fetchUserBanksList } from "./userBanks.api";

export function UserBanksPage() {
  const { t } = useTranslation(I18N_NAMESPACE.USER_BANKS);
  const { t: tCommon } = useTranslation();
  const { title } = useScreenTexts(SCREEN.USER_BANKS);
  const canAssign = useCan(ACTION.USER_BANKS_ASSIGN);
  const [edited, setEdited] = useState<UserBanks | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [year, setYear] = useState(currentYear);
  const { query: filterQuery, filters, setFilters, setPage } = useListQuery<Pick<UserBanksListQuery, "q" | "bank">>();
  const query = { ...filterQuery, year };
  const list = useQuery({
    queryKey: queryKeys.userBanks.list(query),
    queryFn: () => fetchUserBanksList(query),
    placeholderData: keepPreviousData,
  });
  const { data: banks = [], error: banksError } = useBankOptions(year);

  function changeYear(next: number): void {
    setYear(next);
    setSavedMessage(null);
    // Izabrana banka možda nema novu godinu, pa bi filter ostao na banci koje nema u izboru.
    setFilters({ bank: undefined });
  }

  async function finishEditing(finished: UserBanks): Promise<void> {
    // Prije zatvaranja: ako osoba ispadne iz filtrirane liste, fokus ide na naslov ekrana.
    await list.refetch();
    setEdited((current) => (current === finished ? null : current));
    setSavedMessage(t("saved", { name: fullName(finished), year }));
  }

  const columns: readonly Column<UserBanks>[] = [
    { key: "person", header: t("field.person"), cell: (person) => <PersonCell person={person} /> },
    {
      key: "assigned",
      header: t("field.assigned", { year }),
      cell: ({ assigned }) => {
        if (assigned.length === 0) return <span className="text-muted">{tCommon("list.none")}</span>;
        // Dok stiže nova godina, redovi su još iz stare, a `banks` može već biti iz nove.
        if (!list.isPlaceholderData && banks.length > 1 && assigned.length === banks.length) return t("allBanks", { count: assigned.length });
        return assigned.map(({ place }) => place).join(", ");
      },
    },
    { key: "team", header: t("field.team", { year }), cell: ({ team }) => <TeamBanks team={team} /> },
    {
      key: "operations",
      header: t("field.operations"),
      isActions: true,
      cell: (person) =>
        canAssign && (
          <button
            type="button"
            aria-label={t("button.edit", { name: fullName(person) })}
            onClick={() => {
              setSavedMessage(null);
              setEdited(person);
            }}
            className={ICON_BUTTON_STYLE}
          >
            <PencilIcon />
          </button>
        ),
    },
  ];

  return (
    <ScreenPage screen={SCREEN.USER_BANKS} successMessage={savedMessage}>
      <FilterBar>
        <SearchFilter placeholder={t("filter.search")} onChange={(q) => setFilters({ q })} />
        <SelectFilter
          label={t("filter.year")}
          options={filterYearOptions()}
          value={String(year)}
          onChange={(value) => value !== undefined && changeYear(Number(value))}
        />
        <SelectFilter
          label={t("filter.bank")}
          emptyLabel={t("filter.allBanks")}
          options={banks.map(({ id, place }) => ({ value: String(id), label: place }))}
          value={filters.bank?.toString()}
          onChange={(value) => setFilters({ bank: value === undefined ? undefined : Number(value) })}
        />
      </FilterBar>
      <ListAlert error={banksError} />
      <ListView caption={title} query={list} columns={columns} rowKey={({ id }) => id} onPageChange={setPage} />
      {edited && (
        <EditUserBanksDialog
          person={edited}
          year={year}
          onSaved={() => finishEditing(edited)}
          onClose={() => setEdited(null)}
        />
      )}
    </ScreenPage>
  );
}
