import { useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION, SCREEN } from "@shared/access/catalog";
import type { UserAccessListItem } from "@shared/api/accessContract";
import { queryKeys } from "../../api/queryKeys";
import type { Column } from "../../components/list/DataTable";
import { ListView } from "../../components/list/ListView";
import { useListQuery } from "../../components/list/useListQuery";
import { Alert } from "../../components/ui/Alert";
import { ICON_BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { EyeIcon, PencilIcon } from "../../components/ui/icons";
import { PageCard } from "../../components/ui/PageCard";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { PackageTags } from "../access/PackageTags";
import { PersonCell } from "../access/PersonCell";
import { useCan, useMyAccess } from "../access/useMyAccess";
import { fullName } from "../access/fullName";
import { EditUserAccessDialog } from "./components/EditUserAccessDialog";
import { UserAccessFilters, type UserAccessListFilters } from "./components/UserAccessFilters";
import { ViewUserAccessDialog } from "./components/ViewUserAccessDialog";
import { fetchUserAccessList } from "./userAccess.api";

interface OpenDialog {
  person: UserAccessListItem;
  isEditing: boolean;
}

export function UserAccessPage() {
  const { t } = useTranslation(I18N_NAMESPACE.USER_ACCESS);
  const { t: tAccess } = useTranslation(I18N_NAMESPACE.ACCESS);
  const title = tAccess(`screen.${SCREEN.USER_ACCESS}`);
  const queryClient = useQueryClient();
  const canAssign = useCan(ACTION.USER_ACCESS_ASSIGN);
  const { data: myAccess } = useMyAccess();
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const { query, filters, setFilters, setPage } = useListQuery<UserAccessListFilters>();
  const list = useQuery({
    queryKey: queryKeys.userAccess.list(query),
    queryFn: () => fetchUserAccessList(query),
    placeholderData: keepPreviousData,
  });

  function openDialog(next: OpenDialog): void {
    setSavedMessage(null);
    setDialog(next);
  }

  async function finishEditing(finished: OpenDialog): Promise<void> {
    // Paketi osobe vide se i u listi korisnika, a broj osoba uz svaki paket.
    for (const queryKey of [queryKeys.users.all, queryKeys.packages.all]) void queryClient.invalidateQueries({ queryKey });
    // Prije zatvaranja: ako osoba ispadne iz filtrirane liste, dijalog zna da njenog dugmeta nema, pa fokus ide na naslov.
    await list.refetch();
    // Zahtjev može završiti i kad je njegov dijalog već zatvoren; tada drugi dijalog ostaje otvoren.
    setDialog((current) => (current === finished ? null : current));
    setSavedMessage(t("saved", { name: fullName(finished.person) }));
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
      cell: (person) => {
        // Vlastiti pristup se ne mijenja.
        const isEditing = canAssign && person.id !== myAccess?.user.id;
        return (
          <button
            type="button"
            aria-label={t(isEditing ? "button.edit" : "button.view", { name: fullName(person) })}
            onClick={() => openDialog({ person, isEditing })}
            className={ICON_BUTTON_STYLE}
          >
            {isEditing ? <PencilIcon /> : <EyeIcon />}
          </button>
        );
      },
    },
  ];

  return (
    <PageCard title={title} width="screen">
      <Alert tone="success">{savedMessage}</Alert>
      <UserAccessFilters filters={filters} onChange={setFilters} />
      <ListView caption={title} query={list} columns={columns} rowKey={({ id }) => id} onPageChange={setPage} />
      {dialog &&
        (dialog.isEditing ? (
          <EditUserAccessDialog
            person={dialog.person}
            onSaved={() => finishEditing(dialog)}
            onClose={() => setDialog(null)}
          />
        ) : (
          <ViewUserAccessDialog person={dialog.person} onClose={() => setDialog(null)} />
        ))}
    </PageCard>
  );
}
