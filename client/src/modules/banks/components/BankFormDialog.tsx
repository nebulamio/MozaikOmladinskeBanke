import { SCREEN } from "@shared/access/catalog";
import { FormDialog } from "../../../components/form/FormDialog";
import { useScreenTexts } from "../../access/useScreenTexts";
import type { BankForm } from "../useBankForm";
import { BankFields } from "./BankFields";

interface BankFormDialogProps {
  title: string;
  bankForm: BankForm;
  onClose: () => void;
}

export function BankFormDialog({ title, bankForm, onClose }: BankFormDialogProps) {
  const { title: screenTitle } = useScreenTexts(SCREEN.BANKS);
  const { form, submit, errorOf, isPending, alertMessage } = bankForm;
  return (
    <FormDialog
      title={title}
      eyebrow={screenTitle}
      onSubmit={submit}
      isPending={isPending}
      alertMessage={alertMessage}
      onClose={onClose}
    >
      <BankFields form={form} errorOf={errorOf} />
    </FormDialog>
  );
}
