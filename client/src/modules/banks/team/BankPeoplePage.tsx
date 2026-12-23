import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION, SCREEN } from "@shared/access/catalog";
import type { BankPerson } from "@shared/api/bankContract";
import { TEAM_ROLE } from "@shared/constants/teamRole.const";
import { NO_BANK, type BankPeopleListQuery } from "@shared/validation/bankTeam.schema";
import { queryKeys } from "../../../api/queryKeys";
import type { Column } from "../../../components/list/DataTable";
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
import { currentYear, filterYears } from "../bankYears";
import { fetchBankPeople } from "./bankTeam.api";
import { BankPersonDialog } from "./components/BankPersonDialog";
import { TeamRoleTag } from "./components/TeamRoleTag";
import { useBankOptions } from "./useBankTeam";

const TEAM_ROLES = Object.values(TEAM_ROLE);

export function BankPeoplePage() {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const { t: tCommon } = useTranslation();
  const { title } = useScreenTexts(SCREEN.BANK_PEOPLE);
  const canAssign = useCan(ACTION.BANK_PEOPLE_ASSIGN);
  const { data: me } = useCurrentUser();
  const [opened, setOpened] = useState<BankPerson | null>(null);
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

  function changeYear(next: number): void {
    setYear(next);
    // Izabrana banka možda nema novu godinu, pa bi filter ostao na banci koje nema u izboru.
    setFilters({ bank: filters.bank === NO_BANK ? NO_BANK : undefined });
  }

  const columns: Column<BankPerson>[] = [
    { key: "person", header: t("team.person"), cell: (person) => <PersonCell person={person} /> },
    {
      key: "role",
      header: t("people.roleInYear", { year }),
      cell: ({ assignments: [first] }) =>
        first ? <TeamRoleTag role={first.teamRole} /> : <span className="text-muted">{tCommon("list.none")}</span>,
    },
    {
      key: "banks",
      header: t("people.banks", { year }),
      cell: ({ assignments }) =>
        assignments.length === 0 ? (
          <span className="text-muted">{tCommon("list.none")}</span>
        ) : (
          assignments.map(({ place }) => place).join(", ")
        ),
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
            onClick={() => setOpened(person)}
            aria-label={t(canEdit ? "button.edit" : "button.view", { name: fullName(person) })}
            className={ICON_BUTTON_STYLE}
          >
            {canEdit ? <PencilIcon /> : <EyeIcon />}
          </button>
        );
      },
    },
  ];

  return (
    <ScreenPage screen={SCREEN.BANK_PEOPLE}>
      <FilterBar>
        <SearchFilter placeholder={t("people.search")} onChange={(q) => setFilters({ q })} />
        <SelectFilter
          label={t("filter.year")}
          options={filterYears().map((value) => ({ value: String(value), label: String(value) }))}
          value={String(year)}
          onChange={(value) => value !== undefined && changeYear(Number(value))}
        />
        <SelectFilter
          label={t("team.bank")}
          emptyLabel={t("people.allBanks")}
          options={[
            { value: NO_BANK, label: t("people.withoutBank") },
            ...banks.map(({ id, place }) => ({ value: String(id), label: place })),
          ]}
          value={filters.bank?.toString()}
          onChange={(value) => setFilters({ bank: value === undefined || value === NO_BANK ? value : Number(value) })}
        />
        <SelectFilter
          label={t("team.role")}
          emptyLabel={t("people.allRoles")}
          options={TEAM_ROLES.map((role) => ({ value: role, label: t(`teamRole.${role}`) }))}
          value={filters.teamRole}
          onChange={(value) => setFilters({ teamRole: TEAM_ROLES.find((role) => role === value) })}
        />
      </FilterBar>
      <ListView caption={title} query={list} columns={columns} rowKey={({ id }) => id} onPageChange={setPage} />
      {opened && <BankPersonDialog person={opened} year={year} onClose={() => setOpened(null)} />}
    </ScreenPage>
  );
}
