import type { ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import { NOTIFICATION_EMAIL_STATUS, type NotificationEmailStatus } from "@shared/constants/notification.const";
import { Tag } from "../../../components/ui/Tag";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

const TONE: Record<NotificationEmailStatus, ComponentProps<typeof Tag>["tone"]> = {
  [NOTIFICATION_EMAIL_STATUS.SENDING]: "neutral",
  [NOTIFICATION_EMAIL_STATUS.SENT]: "success",
  [NOTIFICATION_EMAIL_STATUS.FAILED]: "warning",
};

export function EmailStatusTag({ status }: { status: NotificationEmailStatus }) {
  const { t } = useTranslation(I18N_NAMESPACE.NOTIFICATIONS);
  return (
    <Tag tone={TONE[status]} hasDot>
      {t(`status.${status}`)}
    </Tag>
  );
}
