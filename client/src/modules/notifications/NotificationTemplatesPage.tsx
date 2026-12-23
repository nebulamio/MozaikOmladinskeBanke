import { useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION, SCREEN } from "@shared/access/catalog";
import type { NotificationTemplateListItem } from "@shared/api/notificationContract";
import { queryKeys } from "../../api/queryKeys";
import type { Column } from "../../components/list/DataTable";
import { ListView } from "../../components/list/ListView";
import { useListQuery } from "../../components/list/useListQuery";
import { ICON_BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { EyeIcon, PencilIcon } from "../../components/ui/icons";
import { formatDateTime } from "../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { fullName } from "../access/fullName";
import { ScreenPage } from "../access/ScreenPage";
import { useCan } from "../access/useMyAccess";
import { useScreenTexts } from "../access/useScreenTexts";
import { EditTemplateDialog } from "./components/EditTemplateDialog";
import { TemplateFilters, type TemplateListFilters } from "./components/TemplateFilters";
import { TemplatePreviewDialog } from "./components/TemplatePreviewDialog";
import { fetchTemplate, fetchTemplates } from "./notifications.api";

type OpenDialog = { kind: "view" | "edit"; item: NotificationTemplateListItem };

export function NotificationTemplatesPage() {
  const { t } = useTranslation(I18N_NAMESPACE.NOTIFICATIONS);
  const { title } = useScreenTexts(SCREEN.NOTIFICATION_TEMPLATES);
  const canEdit = useCan(ACTION.NOTIFICATION_TEMPLATES_EDIT);
  const queryClient = useQueryClient();
  const { query, filters, setFilters, setPage } = useListQuery<TemplateListFilters>();
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const templates = useQuery({
    queryKey: queryKeys.notificationTemplates.list(query),
    queryFn: () => fetchTemplates(query),
    placeholderData: keepPreviousData,
  });

  function openDialog(next: OpenDialog): void {
    setSavedMessage(null);
    setDialog(next);
  }

  const columns: readonly Column<NotificationTemplateListItem>[] = [
    {
      key: "action",
      header: t("field.template"),
      cell: ({ action }) => <span className="font-semibold wrap-anywhere">{t(`action.${action}`)}</span>,
    },
    { key: "subject", header: t("field.subject"), cell: ({ subject }) => <span className="wrap-anywhere">{subject}</span> },
    {
      key: "lastChange",
      header: t("field.lastChange"),
      cell: ({ lastChange }) =>
        lastChange ? `${formatDateTime(lastChange.at)}, ${fullName(lastChange)}` : t("template.initial"),
    },
    {
      key: "operations",
      header: t("field.operations"),
      isActions: true,
      cell: (item) => (
        <>
          <button
            type="button"
            aria-label={t("template.view", { name: t(`action.${item.action}`) })}
            onClick={() => openDialog({ kind: "view", item })}
            className={ICON_BUTTON_STYLE}
          >
            <EyeIcon />
          </button>
          {canEdit && (
            <button
              type="button"
              aria-label={t("template.edit", { name: t(`action.${item.action}`) })}
              onClick={() => openDialog({ kind: "edit", item })}
              className={ICON_BUTTON_STYLE}
            >
              <PencilIcon />
            </button>
          )}
        </>
      ),
    },
  ];

  return (
    <ScreenPage screen={SCREEN.NOTIFICATION_TEMPLATES} successMessage={savedMessage}>
      <TemplateFilters filters={filters} onChange={setFilters} />
      <ListView caption={title} query={templates} columns={columns} rowKey={({ id }) => id} onPageChange={setPage} />
      {dialog?.kind === "view" && (
        <TemplatePreviewDialog
          template={dialog.item}
          loadText={() => fetchTemplate(dialog.item.id)}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "edit" && (
        <EditTemplateDialog
          item={dialog.item}
          onSaved={() => {
            setDialog((current) => (current === dialog ? null : current));
            setSavedMessage(t("template.saved", { name: t(`action.${dialog.item.action}`) }));
            void queryClient.invalidateQueries({ queryKey: queryKeys.notificationTemplates.all });
          }}
          onClose={() => setDialog(null)}
        />
      )}
    </ScreenPage>
  );
}
