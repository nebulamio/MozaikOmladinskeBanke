import { useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION, SCREEN } from "@shared/access/catalog";
import { isAssignableBank } from "@shared/access/teamRules";
import type { BankPerson } from "@shared/api/bankContract";
import { TEAM_ROLE } from "@shared/constants/teamRole.const";
import type { BankPeopleListQuery } from "@shared/validation/bankTeam.schema";
import { queryKeys } from "../../../api/queryKeys";
import type { Column } from "../../../components/list/DataTable";
import { Checkbox } from "../../../components/form/Checkbox";
import { FilterBar, SearchFilter, SelectFilter } from "../../../components/list/filters";
import { ListView } from "../../../components/list/ListView";
import { useListQuery } from "../../../components/list/useListQuery";
import { ICON_BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { EyeIcon, PencilIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fullName } from "../../access/fullName";
import { PersonCell } from "../../access/PersonCell";
import { ScreenPage } from "../../access/ScreenPage";
import { useCan } from "../../access/useMyAccess";
import { useScreenTexts } from "../../access/useScreenTexts";
import { useCurrentUser } from "../../auth/useCurrentUser";
import { currentYear, filterYearOptions } from "../bankYears";
import { fetchBankPeople } from "./bankTeam.api";
import { BankPersonDialog } from "./components/BankPersonDialog";
import { BulkAddDialog } from "./components/BulkAddDialog";
import { BulkRemoveDialog } from "./components/BulkRemoveDialog";
import { SelectionBar, type BulkAction } from "./components/SelectionBar";
import { TeamRoleTag } from "./components/TeamRoleTag";
import { useBankOptions } from "./useBankTeam";
import { usePeopleSelection } from "./usePeopleSelection";

const TEAM_ROLES = Object.values(TEAM_ROLE);
const BULK_DIALOG = { add: BulkAddDialog, remove: BulkRemoveDialog } as const;

export function BankPeoplePage() {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const { title } = useScreenTexts(SCREEN.BANK_PEOPLE);
  const canAssign = useCan(ACTION.BANK_PEOPLE_ASSIGN);
  const { data: me } = useCurrentUser();
  const queryClient = useQueryClient();
  const [opened, setOpened] = useState<BankPerson | null>(null);
  const [bulkAction, setBulkAction] = useState<BulkAction | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [year, setYear] = useState(currentYear);
  const { query: filterQuery, filters, setFilters, setPage } =
    useListQuery<Pick<BankPeopleListQuery, "q" | "bank" | "teamRole">>();
  const query = { ...filterQuery, year };
  const list = useQuery({
    queryKey: queryKeys.bankTeam.people(query),
    queryFn: () => fetchBankPeople(query),
    placeholderData: keepPreviousData,
  });
  const { data: banks = [] } = useBankOptions(year);
  const shown = list.data?.items ?? [];
  const selection = usePeopleSelection(shown);
  // Vlastitu dodjelu niko ne mijenja. Dok stiže nova stranica, redovi mogu nositi banke ranije izabrane godine.
  const canSelect = ({ id }: BankPerson) => id !== me?.id && !list.isPlaceholderData;
  const selectable = shown.filter(canSelect);

  function changeYear(next: number): void {
    setYear(next);
    // Označene osobe nose banke izabrane godine.
    selection.clear();
    setMessage(null);
    // Izabrana banka možda nema novu godinu, pa bi filter ostao na banci koje nema u izboru.
    setFilters({ bank: undefined });
  }

  function closePerson(): void {
    const fresh = opened && queryClient.getQueryData<BankPerson>(queryKeys.bankTeam.person(opened.id, year));
    if (fresh) selection.update(fresh);
    setOpened(null);
  }

  const columns: Column<BankPerson>[] = [
    {
      key: "person",
      header: t("team.person"),
      cell: (person) =>
        canAssign ? (
          <div className="flex items-center gap-2">
            <label className="-ml-2 grid size-touch shrink-0 cursor-pointer place-items-center md:size-control">
              <Checkbox
                aria-label={t("bulk.select", { name: fullName(person) })}
                disabled={!canSelect(person)}
                checked={selection.isSelected(person.id)}
                onChange={(event) => selection.setMany([person], event.target.checked)}
              />
            </label>
            <PersonCell person={person} />
          </div>
        ) : (
          <PersonCell person={person} />
        ),
    },
    {
      key: "role",
      header: t("people.roleInYear", { year }),
      cell: ({ assignments: [first] }) => first && <TeamRoleTag role={first.teamRole} />,
    },
    {
      key: "banks",
      header: t("people.banks", { year }),
      cell: ({ assignments }) => t("people.bankCount", { count: assignments.length }),
    },
    {
      key: "operations",
      header: t("field.operations"),
      isActions: true,
      cell: (person) => {
        const canEdit = canAssign && person.id !== me?.id;
        return (
          <button
            type="button"
            onClick={() => {
              setMessage(null);
              setOpened(person);
            }}
            aria-label={t(canEdit ? "button.edit" : "button.view", { name: fullName(person) })}
            className={ICON_BUTTON_STYLE}
          >
            {canEdit ? <PencilIcon /> : <EyeIcon />}
          </button>
        );
      },
    },
  ];

  const BulkDialog = bulkAction && BULK_DIALOG[bulkAction];

  return (
    <ScreenPage screen={SCREEN.BANK_PEOPLE} successMessage={message}>
      <FilterBar>
        <SearchFilter placeholder={t("people.search")} onChange={(q) => setFilters({ q })} />
        <SelectFilter
          label={t("filter.year")}
          options={filterYearOptions()}
          value={String(year)}
          onChange={(value) => value !== undefined && changeYear(Number(value))}
        />
        <SelectFilter
          label={t("team.bank")}
          emptyLabel={t("people.allBanks")}
          options={banks.filter(isAssignableBank).map(({ id, place }) => ({ value: String(id), label: place }))}
          value={filters.bank?.toString()}
          onChange={(value) => setFilters({ bank: value === undefined ? undefined : Number(value) })}
        />
        <SelectFilter
          label={t("team.role")}
          emptyLabel={t("people.allRoles")}
          options={TEAM_ROLES.map((role) => ({ value: role, label: t(`teamRole.${role}`) }))}
          value={filters.teamRole}
          onChange={(value) => setFilters({ teamRole: TEAM_ROLES.find((role) => role === value) })}
        />
      </FilterBar>
      {canAssign && (
        <SelectionBar
          count={selection.people.length}
          isPageSelected={selectable.length > 0 && selectable.every(({ id }) => selection.isSelected(id))}
          isPageDisabled={selectable.length === 0}
          onTogglePage={(isOn) => selection.setMany(selectable, isOn)}
          onClear={selection.clear}
          onStart={(action) => {
            setMessage(null);
            setBulkAction(action);
          }}
        />
      )}
      <ListView caption={title} query={list} columns={columns} rowKey={({ id }) => id} onPageChange={setPage} />
      {BulkDialog && (
        <BulkDialog
          people={selection.people}
          year={year}
          onDone={(done) => {
            setBulkAction(null);
            selection.clear();
            setMessage(done);
          }}
          onClose={() => setBulkAction(null)}
        />
      )}
      {opened && <BankPersonDialog person={opened} year={year} onClose={closePerson} />}
    </ScreenPage>
  );
}
