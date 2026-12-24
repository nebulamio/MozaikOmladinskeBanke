import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION } from "@shared/access/catalog";
import type { IpExceptionListItem } from "@shared/api/securityContract";
import { displayRange } from "@shared/security/ipRange";
import { queryKeys } from "../../../api/queryKeys";
import type { Column } from "../../../components/list/DataTable";
import { ListView } from "../../../components/list/ListView";
import { useListQuery } from "../../../components/list/useListQuery";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { PencilIcon, TrashIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useCan } from "../../access/useMyAccess";
import { AddedFilters, type AddedListFilters } from "../components/AddedFilters";
import { AddedCell, StackedCell } from "../components/cells";
import { CreateButton } from "../../../components/ui/CreateButton";
import { RowButton } from "../components/RowButton";
import { deleteIpException, fetchIpExceptions } from "../security.api";
import type { SecurityListProps } from "../useSecurityDone";
import { ExceptionDialog } from "./ExceptionDialog";

type OpenDialog = { kind: "create" } | { kind: "edit" | "remove"; exception: IpExceptionListItem };

export function ExceptionList({ onDone, onStart }: SecurityListProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const canEdit = useCan(ACTION.SECURITY_IP_ACCESS_EDIT);
  const { query, filters, setFilters, setPage } = useListQuery<AddedListFilters>();
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const exceptions = useQuery({
    queryKey: queryKeys.security.ipExceptions(query),
    queryFn: () => fetchIpExceptions(query),
    placeholderData: keepPreviousData,
  });

  function openDialog(next: OpenDialog): void {
    onStart();
    setDialog(next);
  }
  function finish(message: string): void {
    setDialog(null);
    onDone(message);
  }

  const columns: readonly Column<IpExceptionListItem>[] = [
    {
      key: "range",
      header: t("field.range"),
      cell: ({ range, description }) => <StackedCell isStrong title={displayRange(range)} notes={[description]} />,
    },
    {
      key: "createdAt",
      header: t("field.addedAt"),
      cell: (exception) => <AddedCell item={exception} systemLabel={t("unknown")} />,
    },
    {
      key: "operations",
      header: t("field.operations"),
      isActions: true,
      cell: (exception) =>
        canEdit && (
          <div className="flex justify-end">
            <RowButton
              label={t("exception.editItem", { range: displayRange(exception.range) })}
              onClick={() => openDialog({ kind: "edit", exception })}
            >
              <PencilIcon />
            </RowButton>
            <RowButton
              label={t("exception.removeItem", { range: displayRange(exception.range) })}
              onClick={() => openDialog({ kind: "remove", exception })}
            >
              <TrashIcon />
            </RowButton>
          </div>
        ),
    },
  ];

  return (
    <>
      <AddedFilters
        searchPlaceholder={t("filter.searchException")}
        filters={filters}
        onChange={setFilters}
        action={canEdit && <CreateButton label={t("exception.create")} onClick={() => openDialog({ kind: "create" })} />}
      />
      <ListView
        caption={t("accessView.exceptions")}
        query={exceptions}
        columns={columns}
        rowKey={({ id }) => id}
        onPageChange={setPage}
      />
      {dialog?.kind === "create" && (
        <ExceptionDialog
          exception={null}
          onSaved={(range) => finish(t("exception.created", { range }))}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "edit" && (
        <ExceptionDialog
          exception={dialog.exception}
          onSaved={(range) => finish(t("exception.updated", { range }))}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "remove" && (
        <ConfirmDialog
          title={t("exception.remove")}
          text={t("exception.removeText", { range: displayRange(dialog.exception.range) })}
          confirmLabel={t("exception.remove")}
          isDangerous
          onConfirm={() => deleteIpException(dialog.exception.id)}
          onDone={() => finish(t("exception.removed", { range: displayRange(dialog.exception.range) }))}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
