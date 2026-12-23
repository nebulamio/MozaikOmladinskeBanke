import { useTranslation } from "react-i18next";
import { BANK_STATUS, type BankStatus } from "@shared/constants/bank.const";
import { Tag } from "../../../components/ui/Tag";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

const TONE_BY_STATUS = {
  [BANK_STATUS.ACTIVE]: "success",
  [BANK_STATUS.INACTIVE]: "neutral",
  [BANK_STATUS.IN_PREPARATION]: "warning",
} as const satisfies Record<BankStatus, string>;

export function BankStatusTag({ status }: { status: BankStatus }) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  return (
    <Tag tone={TONE_BY_STATUS[status]} hasDot>
      {t(`status.${status}`)}
    </Tag>
  );
}
