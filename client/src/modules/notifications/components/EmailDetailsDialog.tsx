import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { NotificationEmailListItem } from "@shared/api/notificationContract";
import { queryKeys } from "../../../api/queryKeys";
import { Detail, DetailList } from "../../../components/ui/DetailList";
import { Dialog } from "../../../components/ui/Dialog";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { formatDateTime } from "../../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fullName } from "../../access/fullName";
import { useScreenTexts } from "../../access/useScreenTexts";
import { fetchSentEmail } from "../notifications.api";
import { EmailFrame } from "./EmailFrame";
import { EmailStatusTag } from "./EmailStatusTag";

export function EmailDetailsDialog({ item, onClose }: { item: NotificationEmailListItem; onClose: () => void }) {
  const { t } = useTranslation(I18N_NAMESPACE.NOTIFICATIONS);
  const { title: screenTitle } = useScreenTexts(SCREEN.NOTIFICATION_LOG);
  const { data: email, error, refetch } = useQuery({
    queryKey: queryKeys.notificationEmails.details(item.id),
    queryFn: () => fetchSentEmail(item.id),
  });

  return (
    <Dialog title={item.subject} eyebrow={screenTitle} layout="panel" onClose={onClose}>
      {email ? (
        <div className="grid gap-4">
          <DetailList>
            <Detail label={t("field.person")}>{fullName(email.person)}</Detail>
            <Detail label={t("field.email")}>{email.email}</Detail>
            <Detail label={t("field.template")}>{t(`action.${email.action}`)}</Detail>
            <Detail label={t("field.status")}>
              <EmailStatusTag status={email.status} />
            </Detail>
            <Detail label={t("field.createdAt")}>{formatDateTime(email.createdAt)}</Detail>
            {email.sentAt && <Detail label={t("field.sentAt")}>{formatDateTime(email.sentAt)}</Detail>}
            {email.providerMessageId && <Detail label={t("field.providerMessageId")}>{email.providerMessageId}</Detail>}
            {email.lastError && (
              <Detail label={t("field.lastError")} isWide>
                {email.lastError}
              </Detail>
            )}
          </DetailList>
          <EmailFrame title={t("preview.frame")} html={email.bodyHtml} />
        </div>
      ) : error ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : (
        <LoadingState />
      )}
    </Dialog>
  );
}
