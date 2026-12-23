import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import type { NotificationTemplateListItem } from "@shared/api/notificationContract";
import type { TemplateTextInput } from "@shared/validation/notification.schema";
import { queryKeys } from "../../../api/queryKeys";
import { Detail, DetailList } from "../../../components/ui/DetailList";
import { Dialog } from "../../../components/ui/Dialog";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fetchTemplatePreview } from "../notifications.api";
import { EmailFrame } from "./EmailFrame";

interface TemplatePreviewDialogProps {
  template: Pick<NotificationTemplateListItem, "id" | "action">;
  /** Sačuvan tekst ili onaj iz otvorene forme. */
  loadText: () => Promise<TemplateTextInput>;
  onClose: () => void;
}

/** Email kakav stiže osobi, s podacima iz primjera. */
export function TemplatePreviewDialog({ template, loadText, onClose }: TemplatePreviewDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.NOTIFICATIONS);
  const { data, error, refetch } = useQuery({
    queryKey: queryKeys.notificationTemplates.preview(template.id),
    queryFn: async () => {
      const { subject, bodyHtml } = await loadText();
      return fetchTemplatePreview(template.id, { subject, bodyHtml });
    },
    // Tekst iz forme se mijenja, a ključ ne, pa se pregled nikad ne čita iz keša.
    gcTime: 0,
  });

  return (
    <Dialog title={t(`action.${template.action}`)} eyebrow={t("preview.title")} layout="panel" onClose={onClose}>
      {data ? (
        <div className="grid gap-4">
          <DetailList>
            <Detail label={t("field.subject")} isWide>
              {data.subject}
            </Detail>
          </DetailList>
          <EmailFrame title={t("preview.frame")} html={data.html} />
        </div>
      ) : error ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : (
        <LoadingState />
      )}
    </Dialog>
  );
}
