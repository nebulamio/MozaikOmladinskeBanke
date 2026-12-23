import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { NotificationEmailListItem } from "@shared/api/notificationContract";
import { queryKeys } from "../../api/queryKeys";
import type { Column } from "../../components/list/DataTable";
import { ListView } from "../../components/list/ListView";
import { useListQuery } from "../../components/list/useListQuery";
import { ICON_BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { EyeIcon } from "../../components/ui/icons";
import { formatDateTime } from "../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { fullName } from "../access/fullName";
import { PersonCell } from "../access/PersonCell";
import { ScreenPage } from "../access/ScreenPage";
import { useScreenTexts } from "../access/useScreenTexts";
import { EmailDetailsDialog } from "./components/EmailDetailsDialog";
import { EmailStatusTag } from "./components/EmailStatusTag";
import { LogFilters, type LogListFilters } from "./components/LogFilters";
import { fetchSentEmails } from "./notifications.api";

export function NotificationLogPage() {
  const { t } = useTranslation(I18N_NAMESPACE.NOTIFICATIONS);
  const { title } = useScreenTexts(SCREEN.NOTIFICATION_LOG);
  const { query, filters, setFilters, setPage } = useListQuery<LogListFilters>();
  const [viewed, setViewed] = useState<NotificationEmailListItem | null>(null);
  const emails = useQuery({
    queryKey: queryKeys.notificationEmails.list(query),
    queryFn: () => fetchSentEmails(query),
    placeholderData: keepPreviousData,
  });

  const columns: readonly Column<NotificationEmailListItem>[] = [
    { key: "person", header: t("field.person"), cell: ({ person, email }) => <PersonCell person={{ ...person, email }} /> },
    { key: "action", header: t("field.template"), cell: ({ action }) => t(`action.${action}`) },
    { key: "status", header: t("field.status"), cell: ({ status }) => <EmailStatusTag status={status} /> },
    { key: "createdAt", header: t("field.createdAt"), cell: ({ createdAt }) => formatDateTime(createdAt) },
    {
      key: "operations",
      header: t("field.operations"),
      isActions: true,
      cell: (email) => (
        <button
          type="button"
          aria-label={t("log.view", { name: fullName(email.person), date: formatDateTime(email.createdAt) })}
          onClick={() => setViewed(email)}
          className={ICON_BUTTON_STYLE}
        >
          <EyeIcon />
        </button>
      ),
    },
  ];

  return (
    <ScreenPage screen={SCREEN.NOTIFICATION_LOG}>
      <LogFilters filters={filters} onChange={setFilters} />
      <ListView caption={title} query={emails} columns={columns} rowKey={({ id }) => id} onPageChange={setPage} />
      {viewed && <EmailDetailsDialog item={viewed} onClose={() => setViewed(null)} />}
    </ScreenPage>
  );
}
