import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  BANK_LOGO_KIND,
  BANK_YEAR_DESCRIPTION_MAX_LENGTH,
  BLUE_GRANT_DEFAULT_MAX_AMOUNT,
  BLUE_GRANT_DEFAULT_MIN_AMOUNT,
  FUNDING_PACKAGE_MAX_LENGTH,
  GRANT_TYPE,
  MUNICIPALITY_PERSON_NAME_MAX_LENGTH,
  MUNICIPALITY_PHONE_MAX_LENGTH,
  PROTOCOL_MAX_LENGTH,
  type MunicipalityType,
} from "@shared/constants/bank.const";
import { GRANT_FIELDS, LOGO_FIELDS } from "@shared/constants/bankYearFields.const";
import { EMAIL_MAX_LENGTH } from "@shared/constants/user.const";
import { formatAmount } from "../../../i18n/formatAmount";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { mayorSection } from "../mayorSection";
import type { YearDetailsForm } from "../useBankYearForms";
import { ImageField } from "../../images/ImageField";
import { YearField } from "./YearField";
import { PanelSection } from "../../../components/ui/PanelSection";

const GRANT_TYPES = Object.values(GRANT_TYPE);
const LOGO_KINDS = Object.values(BANK_LOGO_KIND);

const FieldGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{children}</div>
);

interface YearDetailsFieldsProps {
  yearForm: YearDetailsForm;
  municipalityType: MunicipalityType;
}

export function YearDetailsFields({ yearForm: form, municipalityType }: YearDetailsFieldsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  return (
    <div className="grid gap-6">
      <PanelSection title={t("year.section.general")}>
        <FieldGrid>
          <YearField form={form} name="fundingPackage" label={t("year.field.fundingPackage")} maxLength={FUNDING_PACKAGE_MAX_LENGTH} />
          <YearField
            form={form}
            name="description"
            label={t("year.field.description")}
            maxLength={BANK_YEAR_DESCRIPTION_MAX_LENGTH}
            isMultiline
          />
        </FieldGrid>
      </PanelSection>
      <PanelSection title={t("year.section.logos")}>
        <div className="grid gap-5 lg:grid-cols-2">
          {LOGO_KINDS.map((kind) => (
            <div key={kind} className="grid min-w-0">
              <ImageField
                control={form.form.control}
                name={LOGO_FIELDS[kind]}
                label={t(`year.logo.${kind}`)}
                error={form.errorOf(LOGO_FIELDS[kind])}
                fit="contain"
              />
            </div>
          ))}
        </div>
      </PanelSection>
      <PanelSection title={t("year.section.protocols")}>
        <FieldGrid>
          <YearField form={form} name="oogProtocol" label={t("year.field.oogProtocol")} maxLength={PROTOCOL_MAX_LENGTH} />
          <YearField form={form} name="oogProtocolDate" label={t("year.field.oogProtocolDate")} type="date" />
          <YearField form={form} name="fmProtocol" label={t("year.field.fmProtocol")} maxLength={PROTOCOL_MAX_LENGTH} />
          <YearField form={form} name="fmProtocolDate" label={t("year.field.fmProtocolDate")} type="date" />
        </FieldGrid>
      </PanelSection>
      <PanelSection title={t(mayorSection(municipalityType))}>
        <FieldGrid>
          <YearField form={form} name="mayorName" label={t("year.field.personName")} maxLength={MUNICIPALITY_PERSON_NAME_MAX_LENGTH} />
          <YearField form={form} name="mayorPhone" label={t("year.field.phone")} type="tel" maxLength={MUNICIPALITY_PHONE_MAX_LENGTH} />
          <YearField form={form} name="mayorEmail" label={t("year.field.email")} type="email" maxLength={EMAIL_MAX_LENGTH} />
        </FieldGrid>
      </PanelSection>
      <PanelSection title={t("year.section.representative")}>
        <FieldGrid>
          <YearField
            form={form}
            name="representativeName"
            label={t("year.field.personName")}
            maxLength={MUNICIPALITY_PERSON_NAME_MAX_LENGTH}
          />
        </FieldGrid>
      </PanelSection>
      {GRANT_TYPES.map((type) => {
        const { plannedCount, minAmount, maxAmount } = GRANT_FIELDS[type];
        return (
          <PanelSection key={type} title={t(`year.section.${type}`)}>
            <FieldGrid>
              <YearField form={form} name={plannedCount} label={t(`year.field.${plannedCount}`)} inputMode="numeric" />
              <YearField form={form} name={minAmount} label={t("year.field.minAmount")} inputMode="decimal" />
              <YearField form={form} name={maxAmount} label={t("year.field.maxAmount")} inputMode="decimal" />
            </FieldGrid>
            {type === GRANT_TYPE.BLUE && (
              <p className="mt-2 text-hint text-muted">
                {t("year.blueDefaults", {
                  min: formatAmount(BLUE_GRANT_DEFAULT_MIN_AMOUNT),
                  max: formatAmount(BLUE_GRANT_DEFAULT_MAX_AMOUNT),
                })}
              </p>
            )}
          </PanelSection>
        );
      })}
    </div>
  );
}
