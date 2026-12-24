import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION } from "@shared/access/catalog";
import type { IpBlockListItem } from "@shared/api/securityContract";
import { displayRange } from "@shared/security/ipRange";
import { queryKeys } from "../../../api/queryKeys";
import type { Column } from "../../../components/list/DataTable";
import { ListView } from "../../../components/list/ListView";
import { useListQuery } from "../../../components/list/useListQuery";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { PencilIcon, TrashIcon } from "../../../components/ui/icons";
import { Tag } from "../../../components/ui/Tag";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useCan } from "../../access/useMyAccess";
import { AddedCell, StackedCell, TimeCell } from "../components/cells";
import { RowButton } from "../components/RowButton";
import { deleteIpBlock, fetchIpBlocks } from "../security.api";
import type { SecurityListProps } from "../useSecurityDone";
import { BlockDialog, type BlockTarget } from "./BlockDialog";
import { BlockFilters, type BlockListFilters } from "./BlockFilters";

const NEW_BLOCK: BlockTarget = { kind: "create", range: "", reason: "" };

export function BlockList({ onDone, onStart }: SecurityListProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const canEdit = useCan(ACTION.SECURITY_IP_ACCESS_EDIT);
  const { query, filters, setFilters, setPage } = useListQuery<BlockListFilters>();
  const [edited, setEdited] = useState<BlockTarget | null>(null);
  const [removed, setRemoved] = useState<IpBlockListItem | null>(null);
  const blocks = useQuery({
    queryKey: queryKeys.security.ipBlocks(query),
    queryFn: () => fetchIpBlocks(query),
    placeholderData: keepPreviousData,
  });

  function openForm(target: BlockTarget): void {
    onStart();
    setEdited(target);
  }

  const columns: readonly Column<IpBlockListItem>[] = [
    {
      key: "range",
      header: t("field.range"),
      cell: ({ range, reason, hitCount }) => (
        <StackedCell
          isStrong
          title={displayRange(range)}
          notes={[reason ?? t("block.autoReason"), hitCount > 0 && t("block.hits", { count: hitCount })]}
        />
      ),
    },
    { key: "source", header: t("field.source"), cell: ({ source }) => <Tag tone="neutral">{t(`source.${source}`)}</Tag> },
    {
      key: "expiresAt",
      header: t("field.expiresAt"),
      cell: ({ expiresAt }) => (expiresAt ? <TimeCell at={expiresAt} /> : t("block.never")),
    },
    {
      key: "createdAt",
      header: t("field.blockedAt"),
      cell: (block) => <AddedCell item={block} systemLabel={t(`source.${block.source}`)} />,
    },
    {
      key: "operations",
      header: t("field.operations"),
      isActions: true,
      cell: (block) =>
        canEdit && (
          <div className="flex justify-end">
            <RowButton
              label={t("block.editItem", { range: displayRange(block.range) })}
              onClick={() => openForm({ kind: "edit", block })}
            >
              <PencilIcon />
            </RowButton>
            <RowButton
              label={t("block.removeItem", { range: displayRange(block.range) })}
              onClick={() => {
                onStart();
                setRemoved(block);
              }}
            >
              <TrashIcon />
            </RowButton>
          </div>
        ),
    },
  ];

  return (
    <>
      <BlockFilters filters={filters} onChange={setFilters} onCreate={canEdit ? () => openForm(NEW_BLOCK) : undefined} />
      <ListView
        caption={t("accessView.blocks")}
        query={blocks}
        columns={columns}
        rowKey={({ id }) => id}
        onPageChange={setPage}
      />
      {edited && (
        <BlockDialog
          target={edited}
          onSaved={(range) => {
            setEdited(null);
            onDone(edited.kind === "edit" ? t("block.updated", { range }) : t("block.created", { range }));
          }}
          onClose={() => setEdited(null)}
        />
      )}
      {removed && (
        <ConfirmDialog
          title={t("block.remove")}
          text={t("block.removeText", { range: displayRange(removed.range) })}
          confirmLabel={t("block.remove")}
          isDangerous
          onConfirm={() => deleteIpBlock(removed.id)}
          onDone={() => {
            setRemoved(null);
            onDone(t("block.removed", { range: displayRange(removed.range) }));
          }}
          onClose={() => setRemoved(null)}
        />
      )}
    </>
  );
}
