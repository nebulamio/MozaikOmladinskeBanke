import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ACTION, SCREEN } from "@shared/access/catalog";
import type { UserListItem } from "@shared/api/accessContract";
import { USER_SORT } from "@shared/constants/user.const";
import { queryKeys } from "../../api/queryKeys";
import type { Column } from "../../components/list/DataTable";
import { ListView } from "../../components/list/ListView";
import { useListQuery } from "../../components/list/useListQuery";
import { BUTTON_STYLE, ICON_BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { EyeIcon, PencilIcon, PlusIcon } from "../../components/ui/icons";
import { formatDate } from "../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { fullName } from "../access/fullName";
import { PersonCell } from "../access/PersonCell";
import { ScreenPage } from "../access/ScreenPage";
import { useCan, useMyAccess } from "../access/useMyAccess";
import { useScreenTexts } from "../access/useScreenTexts";
import { AccountStateTag } from "./AccountStateTag";
import { UserDialogs, type OpenUserDialog, type UserDone } from "./components/UserDialogs";
import { UserFilters, type UserListFilters } from "./UserFilters";
import { fetchUsers } from "./users.api";

export function UsersPage() {
  const { t } = useTranslation(I18N_NAMESPACE.USERS);
  const { title } = useScreenTexts(SCREEN.USERS);
  const canCreate = useCan(ACTION.USERS_CREATE);
  const canEdit = useCan(ACTION.USERS_EDIT);
  const { data: access } = useMyAccess();
  const { query, filters, setFilters, setPage } = useListQuery<UserListFilters>();
  const [dialog, setDialog] = useState<OpenUserDialog | null>(null);
  const [done, setDone] = useState<UserDone | null>(null);
  const createButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (done?.isDeleted) createButton.current?.focus();
  }, [done]);
  const users = useQuery({
    queryKey: queryKeys.users.list(query),
    queryFn: () => fetchUsers(query),
    placeholderData: keepPreviousData,
  });

  function openDialog(next: OpenUserDialog): void {
    setDone(null);
    setDialog(next);
  }

  const isOldestFirst = filters.sort === USER_SORT.REGISTERED_OLDEST;
  const columns: readonly Column<UserListItem>[] = [
    { key: "person", header: t("field.person"), cell: (user) => <PersonCell person={user} /> },
    { key: "state", header: t("field.state"), cell: ({ state }) => <AccountStateTag state={state} /> },
    { key: "gender", header: t("field.gender"), cell: ({ gender }) => (gender ? t(`gender.${gender}`) : t("noData")) },
    {
      key: "birthDate",
      header: t("field.birthDate"),
      cell: ({ birthDate }) => (birthDate ? formatDate(birthDate) : t("noData")),
    },
    {
      key: "createdAt",
      header: t("field.createdAt"),
      cell: ({ createdAt }) => formatDate(createdAt),
      sort: {
        isAscending: isOldestFirst,
        onToggle: () => setFilters({ sort: isOldestFirst ? USER_SORT.REGISTERED_NEWEST : USER_SORT.REGISTERED_OLDEST }),
        toggleLabel: isOldestFirst ? t("sort.toNewest") : t("sort.toOldest"),
      },
    },
    {
      key: "actions",
      header: t("field.actions"),
      isActions: true,
      cell: (user) => (
        <div className="flex justify-end">
          {/* Jedno dugme po redu: olovka otvara panel s formom i ostalim podacima; vlastiti račun se ovdje samo gleda. */}
          {canEdit && user.id !== access?.user.id ? (
            <button
              type="button"
              aria-label={t("edit", { name: fullName(user) })}
              onClick={() => openDialog({ kind: "edit", user })}
              className={ICON_BUTTON_STYLE}
            >
              <PencilIcon />
            </button>
          ) : (
            <button
              type="button"
              aria-label={t("view", { name: fullName(user) })}
              onClick={() => openDialog({ kind: "view", user })}
              className={ICON_BUTTON_STYLE}
            >
              <EyeIcon />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <ScreenPage screen={SCREEN.USERS} successMessage={done?.message}>
      <UserFilters
        filters={filters}
        onChange={setFilters}
        action={
          canCreate && (
            <button
              ref={createButton}
              type="button"
              onClick={() => openDialog({ kind: "create" })}
              className={BUTTON_STYLE.primary}
            >
              <PlusIcon className="size-4" />
              {t("create.action")}
            </button>
          )
        }
      />
      <ListView caption={title} query={users} columns={columns} rowKey={({ id }) => id} onPageChange={setPage} />
      {dialog && (
        <UserDialogs
          open={dialog}
          onClose={() => setDialog(null)}
          onDone={(finished) => {
            // Zahtjev može završiti i kad je njegov dijalog već zatvoren; tada drugi dijalog ostaje otvoren.
            setDialog((current) => (current === dialog ? null : current));
            setDone(finished);
          }}
        />
      )}
    </ScreenPage>
  );
}
