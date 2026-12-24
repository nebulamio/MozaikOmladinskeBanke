import { useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION, SCREEN } from "@shared/access/catalog";
import type { UserAccessListItem } from "@shared/api/accessContract";
import { queryKeys } from "../../api/queryKeys";
import type { Column } from "../../components/list/DataTable";
import { ListView } from "../../components/list/ListView";
import { useListQuery } from "../../components/list/useListQuery";
import { ICON_BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { PencilIcon } from "../../components/ui/icons";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { PackageTags } from "../access/PackageTags";
import { PersonCell } from "../access/PersonCell";
import { ScreenPage } from "../access/ScreenPage";
import { useCan } from "../access/useMyAccess";
import { useScreenTexts } from "../access/useScreenTexts";
import { fullName } from "../access/fullName";
import { EditUserAccessDialog } from "./components/EditUserAccessDialog";
import { UserAccessFilters, type UserAccessListFilters } from "./components/UserAccessFilters";
import { fetchUserAccessList } from "./userAccess.api";

export function UserAccessPage() {
  const { t } = useTranslation(I18N_NAMESPACE.USER_ACCESS);
  const { title } = useScreenTexts(SCREEN.USER_ACCESS);
  const queryClient = useQueryClient();
  const canAssign = useCan(ACTION.USER_ACCESS_ASSIGN);
  const [edited, setEdited] = useState<UserAccessListItem | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const { query, filters, setFilters, setPage } = useListQuery<UserAccessListFilters>();
  const list = useQuery({
    queryKey: queryKeys.userAccess.list(query),
    queryFn: () => fetchUserAccessList(query),
    placeholderData: keepPreviousData,
  });

  function startEditing(next: UserAccessListItem): void {
    setSavedMessage(null);
    setEdited(next);
  }

  async function finishEditing(finished: UserAccessListItem): Promise<void> {
    // Paketi osobe vide se i u listi korisnika, a broj osoba uz svaki paket.
    for (const queryKey of [queryKeys.users.all, queryKeys.packages.all]) void queryClient.invalidateQueries({ queryKey });
    // Prije zatvaranja: ako osoba ispadne iz filtrirane liste, dijalog zna da njenog dugmeta nema, pa fokus ide na naslov.
    await list.refetch();
    // Zahtjev može završiti i kad je njegov dijalog već zatvoren; tada drugi dijalog ostaje otvoren.
    setEdited((current) => (current === finished ? null : current));
    setSavedMessage(t("saved", { name: fullName(finished) }));
  }

  const columns: readonly Column<UserAccessListItem>[] = [
    { key: "person", header: t("field.person"), cell: (person) => <PersonCell person={person} /> },
    { key: "packages", header: t("field.packages"), cell: ({ packages }) => <PackageTags packages={packages} /> },
    {
      key: "directActionCount",
      header: t("field.directActionCount"),
      cell: ({ directActionCount }) => directActionCount,
    },
    {
      key: "operations",
      header: t("field.operations"),
      isActions: true,
      cell: (person) =>
        canAssign && (
          <button
            type="button"
            aria-label={t("button.edit", { name: fullName(person) })}
            onClick={() => startEditing(person)}
            className={ICON_BUTTON_STYLE}
          >
            <PencilIcon />
          </button>
        ),
    },
  ];

  return (
    <ScreenPage screen={SCREEN.USER_ACCESS} successMessage={savedMessage}>
      <UserAccessFilters filters={filters} onChange={setFilters} />
      <ListView caption={title} query={list} columns={columns} rowKey={({ id }) => id} onPageChange={setPage} />
      {edited && (
        <EditUserAccessDialog person={edited} onSaved={() => finishEditing(edited)} onClose={() => setEdited(null)} />
      )}
    </ScreenPage>
  );
}
