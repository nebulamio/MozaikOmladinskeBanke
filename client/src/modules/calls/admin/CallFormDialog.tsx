import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import { GRANT_TYPE } from "@shared/constants/bank.const";
import { useIsImageUploading } from "../../images/useImageUpload";
import { FormDialog } from "../../../components/form/FormDialog";
import { PanelSection } from "../../../components/ui/PanelSection";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useScreenTexts } from "../../access/useScreenTexts";
import { CallBankFields } from "./CallBankFields";
import { CallBasicFields } from "./CallBasicFields";
import { CallConditionFields } from "./CallConditionFields";
import { CallDateFields } from "./CallDateFields";
import type { CallForm } from "./useCallForm";

interface CallFormDialogProps {
  title: string;
  callForm: CallForm;
  years: readonly number[];
  /** Izostavljeno za novi poziv. */
  callId?: number;
  onClose: () => void;
}

export function CallFormDialog({ title, callForm, years, callId, onClose }: CallFormDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.CALLS);
  const { title: screenTitle } = useScreenTexts(SCREEN.CALLS);
  // Slika u poziv ulazi tek kad se pošalje do kraja.
  const isUploading = useIsImageUploading();
  const chosenType = useWatch({ control: callForm.form.control, name: "grantType" });
  const grantType = chosenType === GRANT_TYPE.BLUE ? GRANT_TYPE.BLUE : GRANT_TYPE.ORANGE;

  return (
    <FormDialog
      title={title}
      eyebrow={screenTitle}
      onSubmit={callForm.submit}
      isPending={callForm.isPending}
      isLoading={isUploading}
      alertMessage={callForm.alertMessage}
      className="grid gap-7"
      onClose={onClose}
    >
      <PanelSection title={t("section.basic")}>
        <CallBasicFields callForm={callForm} years={years} isNew={callId === undefined} />
      </PanelSection>
      <PanelSection title={t("section.dates")}>
        <CallDateFields callForm={callForm} grantType={grantType} />
      </PanelSection>
      <PanelSection title={t("section.banks")}>
        <CallBankFields callForm={callForm} callId={callId} />
      </PanelSection>
      <PanelSection title={t("section.conditions")}>
        <CallConditionFields callForm={callForm} grantType={grantType} />
      </PanelSection>
    </FormDialog>
  );
}
