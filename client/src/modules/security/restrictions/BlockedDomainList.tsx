import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION } from "@shared/access/catalog";
import type { BlockedEmailDomainCreated, BlockedEmailDomainListItem } from "@shared/api/securityContract";
import { queryKeys } from "../../../api/queryKeys";
import type { Column } from "../../../components/list/DataTable";
import { ListView } from "../../../components/list/ListView";
import { useListQuery } from "../../../components/list/useListQuery";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { TrashIcon } from "../../../components/ui/icons";
import { formatDate } from "../../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useCan } from "../../access/useMyAccess";
import { AddedFilters, type AddedListFilters } from "../components/AddedFilters";
import { AddedCell, StackedCell } from "../components/cells";
import { CreateButton } from "../../../components/ui/CreateButton";
import { RowButton } from "../components/RowButton";
import { fetchBlockedDomains, unblockEmailDomain } from "../security.api";
import type { SecurityListProps } from "../useSecurityDone";
import { BlockDomainDialog } from "./BlockDomainDialog";

export function BlockedDomainList({ onDone, onStart }: SecurityListProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const canEdit = useCan(ACTION.SECURITY_RESTRICTIONS_EDIT);
  const { query, filters, setFilters, setPage } = useListQuery<AddedListFilters>();
  const [isAdding, setIsAdding] = useState(false);
  const [removed, setRemoved] = useState<BlockedEmailDomainListItem | null>(null);
  const domains = useQuery({
    queryKey: queryKeys.security.emailDomains(query),
    queryFn: () => fetchBlockedDomains(query),
    placeholderData: keepPreviousData,
  });

  const rejectedText = ({ rejectedCount, lastRejectedAt }: BlockedEmailDomainListItem) =>
    lastRejectedAt && t("domain.rejected", { count: rejectedCount, date: formatDate(lastRejectedAt) });

  const columns: readonly Column<BlockedEmailDomainListItem>[] = [
    {
      key: "domain",
      header: t("field.domain"),
      cell: (item) => (
        <StackedCell isStrong title={item.domain} notes={[item.reason ?? t("domain.defaultReason"), rejectedText(item)]} />
      ),
    },
    {
      key: "createdAt",
      header: t("field.addedAt"),
      cell: (domain) => <AddedCell item={domain} systemLabel={t("initialList")} />,
    },
    {
      key: "operations",
      header: t("field.operations"),
      isActions: true,
      cell: (item) =>
        canEdit && (
          <RowButton
            label={t("domain.removeItem", { domain: item.domain })}
            onClick={() => {
              onStart();
              setRemoved(item);
            }}
          >
            <TrashIcon />
          </RowButton>
        ),
    },
  ];

  function startAdding(): void {
    onStart();
    setIsAdding(true);
  }

  function finishAdding({ domain, existingUsers }: BlockedEmailDomainCreated): void {
    setIsAdding(false);
    onDone(existingUsers > 0 ? t("domain.createdWithUsers", { domain, count: existingUsers }) : t("domain.created", { domain }));
  }

  return (
    <>
      <AddedFilters
        searchPlaceholder={t("filter.searchDomain")}
        filters={filters}
        onChange={setFilters}
        action={canEdit && <CreateButton label={t("domain.create")} onClick={startAdding} />}
      />
      <ListView
        caption={t("restrictionView.domains")}
        query={domains}
        columns={columns}
        rowKey={({ id }) => id}
        onPageChange={setPage}
      />
      {isAdding && <BlockDomainDialog onSaved={finishAdding} onClose={() => setIsAdding(false)} />}
      {removed && (
        <ConfirmDialog
          title={t("domain.remove")}
          text={t("domain.removeText", { domain: removed.domain })}
          confirmLabel={t("domain.remove")}
          isDangerous
          onConfirm={() => unblockEmailDomain(removed.id)}
          onDone={() => {
            setRemoved(null);
            onDone(t("domain.removed", { domain: removed.domain }));
          }}
          onClose={() => setRemoved(null)}
        />
      )}
    </>
  );
}
