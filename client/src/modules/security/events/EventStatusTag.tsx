import { useTranslation } from "react-i18next";
import type { SecurityEventListItem } from "@shared/api/securityContract";
import { SECURITY_EVENT_STATUS } from "@shared/constants/securityEvent.const";
import { Tag } from "../../../components/ui/Tag";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

export function EventStatusTag({ reviewed }: Pick<SecurityEventListItem, "reviewed">) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const status = reviewed ? SECURITY_EVENT_STATUS.REVIEWED : SECURITY_EVENT_STATUS.NEW;
  return (
    <Tag tone={reviewed ? "success" : "warning"} hasDot>
      {t(`eventStatus.${status}`)}
    </Tag>
  );
}
