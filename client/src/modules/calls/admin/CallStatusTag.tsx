import { useTranslation } from "react-i18next";
import { CALL_STATUS, type CallStatus } from "@shared/constants/call.const";
import { Tag } from "../../../components/ui/Tag";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

const TONE_BY_STATUS = {
  [CALL_STATUS.OPEN]: "success",
  [CALL_STATUS.SCHEDULED]: "warning",
  [CALL_STATUS.CLOSED]: "neutral",
} as const satisfies Record<CallStatus, string>;

export function CallStatusTag({ status }: { status: CallStatus }) {
  const { t } = useTranslation(I18N_NAMESPACE.CALLS);
  return (
    <Tag tone={TONE_BY_STATUS[status]} hasDot>
      {t(`status.${status}`)}
    </Tag>
  );
}
