import { useTranslation } from "react-i18next";
import type { BankDetails } from "@shared/api/bankContract";
import { bankPath } from "@shared/constants/bank.const";
import { Detail, DetailList } from "../../../components/ui/DetailList";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { BankStatusTag } from "./BankStatusTag";

export function BankDetailsList({ bank }: { bank: BankDetails }) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const missing = t("notEntered");
  return (
    <DetailList>
      <Detail label={t("field.status")}>
        <BankStatusTag status={bank.status} />
      </Detail>
      <Detail label={t("field.municipalityType")}>{t(`municipalityType.${bank.municipalityType}`)}</Detail>
      <Detail label={t("field.code")}>{bank.code ?? missing}</Detail>
      <Detail label={t("field.foundedYear")}>{bank.foundedYear ?? missing}</Detail>
      <Detail label={t("field.slug")} isWide>
        {bankPath(bank.slug)}
      </Detail>
      <Detail label={t("field.address")} isWide>
        {bank.address ?? missing}
      </Detail>
    </DetailList>
  );
}
