import { useTranslation } from "react-i18next";
import {
  SUPPORT_TICKET_PRIORITY,
  SUPPORT_TICKET_STATUS,
  type SupportTicketCategory,
  type SupportTicketPriority,
  type SupportTicketStatus,
} from "@shared/constants/support.const";
import { Tag } from "../../components/ui/Tag";
import { I18N_NAMESPACE } from "../../i18n/namespaces";

const TONE_BY_STATUS = {
  [SUPPORT_TICKET_STATUS.OPEN]: "warning",
  [SUPPORT_TICKET_STATUS.RESOLVED]: "success",
} as const satisfies Record<SupportTicketStatus, string>;

const TONE_BY_PRIORITY = {
  [SUPPORT_TICKET_PRIORITY.LOW]: "neutral",
  [SUPPORT_TICKET_PRIORITY.NORMAL]: "neutral",
  [SUPPORT_TICKET_PRIORITY.HIGH]: "warning",
  [SUPPORT_TICKET_PRIORITY.URGENT]: "danger",
} as const satisfies Record<SupportTicketPriority, string>;

export function StatusTag({ status }: { status: SupportTicketStatus }) {
  const { t } = useTranslation(I18N_NAMESPACE.SUPPORT);
  return (
    <Tag tone={TONE_BY_STATUS[status]} hasDot>
      {t(`status.${status}`)}
    </Tag>
  );
}

export function PriorityTag({ priority }: { priority: SupportTicketPriority }) {
  const { t } = useTranslation(I18N_NAMESPACE.SUPPORT);
  return <Tag tone={TONE_BY_PRIORITY[priority]}>{t(`priority.${priority}`)}</Tag>;
}

/** Nazivi kategorija su isti kao u obrascu „Kontaktiraj nas“. */
export function CategoryTag({ category }: { category: SupportTicketCategory }) {
  const { t } = useTranslation(I18N_NAMESPACE.HELP);
  return <Tag tone="neutral">{t(`category.${category}`)}</Tag>;
}
