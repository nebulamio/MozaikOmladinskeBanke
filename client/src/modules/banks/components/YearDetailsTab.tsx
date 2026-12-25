import type { MunicipalityType } from "@shared/constants/bank.const";
import type { BankYearDetails } from "@shared/validation/bankYear.schema";
import { useIsImageUploading } from "../../images/useImageUpload";
import { useYearDetailsForm } from "../useBankYearForms";
import { YearDetailsFields } from "./YearDetailsFields";
import { YearForm } from "./YearForm";

interface YearDetailsTabProps {
  details: BankYearDetails;
  municipalityType: MunicipalityType;
  save: (details: BankYearDetails) => Promise<void>;
  onDirtyChange: (isDirty: boolean) => void;
}

export function YearDetailsTab({ details, municipalityType, save, onDirtyChange }: YearDetailsTabProps) {
  const yearForm = useYearDetailsForm({ saved: details, save });
  const isUploading = useIsImageUploading();
  return (
    <YearForm
      submit={yearForm.submit}
      isPending={yearForm.isPending}
      isDirty={yearForm.form.formState.isDirty}
      isUploading={isUploading}
      alertMessage={yearForm.alertMessage}
      onUndo={() => yearForm.form.reset()}
      onDirtyChange={onDirtyChange}
    >
      <YearDetailsFields yearForm={yearForm} municipalityType={municipalityType} />
    </YearForm>
  );
}
