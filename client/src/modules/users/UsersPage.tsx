import { useState } from "react";
import { useTranslation } from "react-i18next";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { SCREEN } from "@shared/access/catalog";
import type { UserListItem } from "@shared/api/accessContract";
import { queryKeys } from "../../api/queryKeys";
import type { Column } from "../../components/list/DataTable";
import { ListView } from "../../components/list/ListView";
import { useListQuery } from "../../components/list/useListQuery";
import { ICON_BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { EyeIcon } from "../../components/ui/icons";
import { PageCard } from "../../components/ui/PageCard";
import { formatDate } from "../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { PackageTags } from "../access/PackageTags";
import { PersonCell } from "../access/PersonCell";
import { AccountStateTag } from "./AccountStateTag";
import { UserDetailsDialog } from "./UserDetailsDialog";
import { UserFilters, type UserListFilters } from "./UserFilters";
import { fullName } from "../access/fullName";
import { fetchUsers } from "./users.api";

export function UsersPage() {
  const { t } = useTranslation(I18N_NAMESPACE.USERS);
  const { t: tAccess } = useTranslation(I18N_NAMESPACE.ACCESS);
  const { query, filters, setFilters, setPage } = useListQuery<UserListFilters>();
  const [viewed, setViewed] = useState<UserListItem | null>(null);
  const users = useQuery({
    queryKey: queryKeys.users.list(query),
    queryFn: () => fetchUsers(query),
    placeholderData: keepPreviousData,
  });
  const title = tAccess(`screen.${SCREEN.USERS}`);

  const columns: readonly Column<UserListItem>[] = [
    { key: "person", header: t("field.person"), cell: (user) => <PersonCell person={user} /> },
    { key: "state", header: t("field.state"), cell: ({ state }) => <AccountStateTag state={state} /> },
    { key: "packages", header: t("field.packages"), cell: ({ packages }) => <PackageTags packages={packages} /> },
    { key: "createdAt", header: t("field.createdAt"), cell: ({ createdAt }) => formatDate(createdAt) },
    {
      key: "actions",
      header: t("field.actions"),
      cell: (user) => (
        <button
          type="button"
          aria-label={t("view", { name: fullName(user) })}
          onClick={() => setViewed(user)}
          className={ICON_BUTTON_STYLE}
        >
          <EyeIcon />
        </button>
      ),
    },
  ];

  return (
    <PageCard title={title} width="screen">
      <UserFilters filters={filters} onChange={setFilters} />
      <ListView caption={title} query={users} columns={columns} rowKey={({ id }) => id} onPageChange={setPage} />
      {viewed && <UserDetailsDialog user={viewed} onClose={() => setViewed(null)} />}
    </PageCard>
  );
}
