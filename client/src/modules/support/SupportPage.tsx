import { useState } from "react";
import { useTranslation } from "react-i18next";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { SCREEN } from "@shared/access/catalog";
import type { SupportTicketListItem } from "@shared/api/supportContract";
import { SUPPORT_TICKET_STATUS } from "@shared/constants/support.const";
import { queryKeys } from "../../api/queryKeys";
import type { Column } from "../../components/list/DataTable";
import { ListView } from "../../components/list/ListView";
import { useListQuery } from "../../components/list/useListQuery";
import { ICON_BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { EyeIcon, ImageIcon } from "../../components/ui/icons";
import { formatDateTime } from "../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { fullName } from "../access/fullName";
import { ScreenPage } from "../access/ScreenPage";
import { useScreenTexts } from "../access/useScreenTexts";
import { fetchTickets } from "./support.api";
import { SupportFilters, type SupportListFilters } from "./SupportFilters";
import { SupportStats } from "./SupportStats";
import { TicketDialog } from "./TicketDialog";
import { CategoryTag, PriorityTag, StatusTag } from "./TicketTags";

/** Lista se otvara s porukama koje čekaju rješenje. */
const INITIAL_FILTERS: Partial<SupportListFilters> = { status: SUPPORT_TICKET_STATUS.OPEN };

function TicketCell({ ticket }: { ticket: SupportTicketListItem }) {
  const { t } = useTranslation(I18N_NAMESPACE.SUPPORT);
  const { id, subject, sender, email, attachmentCount } = ticket;
  return (
    <div className="min-w-0">
      <p className="line-clamp-2 font-semibold wrap-anywhere">
        <span className="text-muted">#{id}</span> {subject}
        {attachmentCount > 0 && (
          <span className="ml-2 inline-flex items-center gap-1 align-middle text-hint font-normal text-muted">
            <ImageIcon className="size-4" />
            <span className="sr-only">{t("attachmentCount", { count: attachmentCount })}</span>
            <span aria-hidden="true">{attachmentCount}</span>
          </span>
        )}
      </p>
      <p className="line-clamp-2 text-hint wrap-anywhere text-muted">{sender ? `${fullName(sender)} · ${email}` : email}</p>
    </div>
  );
}

export function SupportPage() {
  const { t } = useTranslation(I18N_NAMESPACE.SUPPORT);
  const { title } = useScreenTexts(SCREEN.SUPPORT);
  const { query, filters, setFilters, setPage } = useListQuery<SupportListFilters>(INITIAL_FILTERS);
  const [viewed, setViewed] = useState<SupportTicketListItem | null>(null);
  const tickets = useQuery({
    queryKey: queryKeys.support.list(query),
    queryFn: () => fetchTickets(query),
    placeholderData: keepPreviousData,
  });

  const columns: readonly Column<SupportTicketListItem>[] = [
    { key: "ticket", header: t("field.ticket"), cell: (ticket) => <TicketCell ticket={ticket} /> },
    { key: "category", header: t("field.category"), cell: ({ category }) => <CategoryTag category={category} /> },
    { key: "priority", header: t("field.priority"), cell: ({ priority }) => <PriorityTag priority={priority} /> },
    { key: "status", header: t("field.status"), cell: ({ status }) => <StatusTag status={status} /> },
    {
      key: "assignee",
      header: t("field.assignee"),
      cell: ({ assignee }) => (assignee ? fullName(assignee) : <span className="text-muted">{t("notAssigned")}</span>),
    },
    { key: "createdAt", header: t("field.createdAt"), cell: ({ createdAt }) => formatDateTime(createdAt) },
    {
      key: "actions",
      header: t("field.actions"),
      isActions: true,
      cell: (ticket) => (
        <button
          type="button"
          aria-label={t("view", { id: ticket.id })}
          onClick={() => setViewed(ticket)}
          className={ICON_BUTTON_STYLE}
        >
          <EyeIcon />
        </button>
      ),
    },
  ];

  return (
    <ScreenPage screen={SCREEN.SUPPORT} summary={<SupportStats />}>
      <SupportFilters filters={filters} onChange={setFilters} />
      <ListView caption={title} query={tickets} columns={columns} rowKey={({ id }) => id} onPageChange={setPage} />
      {viewed && <TicketDialog ticket={viewed} onClose={() => setViewed(null)} />}
    </ScreenPage>
  );
}
