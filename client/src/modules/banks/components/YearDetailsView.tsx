import { useTranslation } from "react-i18next";
import { BANK_LOGO_KIND, GRANT_TYPE, type MunicipalityType } from "@shared/constants/bank.const";
import { GRANT_FIELDS, LOGO_FIELDS } from "@shared/constants/bankYearFields.const";
import type { BankYearDetails } from "@shared/validation/bankYear.schema";
import { Detail, DetailList } from "../../../components/ui/DetailList";
import { formatAmount } from "../../../i18n/formatAmount";
import { formatDate } from "../../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { PageImageView } from "../../images/PageImageView";
import { mayorSection } from "../mayorSection";
import { PanelSection } from "../../../components/ui/PanelSection";

const GRANT_TYPES = Object.values(GRANT_TYPE);
const LOGO_KINDS = Object.values(BANK_LOGO_KIND);

interface YearDetailsViewProps {
  details: BankYearDetails;
  municipalityType: MunicipalityType;
}

/** Podaci godine za osobu koja ih samo pregleda. */
export function YearDetailsView({ details, municipalityType }: YearDetailsViewProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const missing = t("notEntered");
  const dateText = (date: string | null) => (date === null ? missing : formatDate(date));
  const amountText = (amount: number | null) => (amount === null ? missing : formatAmount(amount));

  return (
    <div className="grid gap-6">
      <PanelSection title={t("year.section.general")}>
        <DetailList>
          <Detail label={t("year.field.fundingPackage")}>{details.fundingPackage ?? missing}</Detail>
          <Detail label={t("year.field.description")} isWide>
            <span className="whitespace-pre-line">{details.description ?? missing}</span>
          </Detail>
        </DetailList>
      </PanelSection>
      <PanelSection title={t("year.section.logos")}>
        <DetailList>
          {LOGO_KINDS.map((kind) => {
            const logo = details[LOGO_FIELDS[kind]];
            return (
              <Detail key={kind} label={t(`year.logo.${kind}`)}>
                {logo ? <PageImageView image={logo} alt={t(`year.logo.${kind}`)} className="h-24 w-40 object-contain" /> : missing}
              </Detail>
            );
          })}
        </DetailList>
      </PanelSection>
      <PanelSection title={t("year.section.protocols")}>
        <DetailList>
          <Detail label={t("year.field.oogProtocol")}>{details.oogProtocol ?? missing}</Detail>
          <Detail label={t("year.field.oogProtocolDate")}>{dateText(details.oogProtocolDate)}</Detail>
          <Detail label={t("year.field.fmProtocol")}>{details.fmProtocol ?? missing}</Detail>
          <Detail label={t("year.field.fmProtocolDate")}>{dateText(details.fmProtocolDate)}</Detail>
        </DetailList>
      </PanelSection>
      <PanelSection title={t(mayorSection(municipalityType))}>
        <DetailList>
          <Detail label={t("year.field.personName")}>{details.mayorName ?? missing}</Detail>
          <Detail label={t("year.field.phone")}>{details.mayorPhone ?? missing}</Detail>
          <Detail label={t("year.field.email")}>{details.mayorEmail ?? missing}</Detail>
        </DetailList>
      </PanelSection>
      <PanelSection title={t("year.section.representative")}>
        <DetailList>
          <Detail label={t("year.field.personName")}>{details.representativeName ?? missing}</Detail>
        </DetailList>
      </PanelSection>
      {GRANT_TYPES.map((type) => {
        const { plannedCount, minAmount, maxAmount } = GRANT_FIELDS[type];
        return (
          <PanelSection key={type} title={t(`year.section.${type}`)}>
            <DetailList>
              <Detail label={t(`year.field.${plannedCount}`)}>{details[plannedCount] ?? missing}</Detail>
              <Detail label={t("year.field.minAmount")}>{amountText(details[minAmount])}</Detail>
              <Detail label={t("year.field.maxAmount")}>{amountText(details[maxAmount])}</Detail>
            </DetailList>
          </PanelSection>
        );
      })}
    </div>
  );
}
