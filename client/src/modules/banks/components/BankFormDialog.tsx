import { useId } from "react";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import { Alert } from "../../../components/ui/Alert";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { Dialog } from "../../../components/ui/Dialog";
import { useScreenTexts } from "../../access/useScreenTexts";
import type { BankForm } from "../useBankForm";
import { BankFields } from "./BankFields";

interface BankFormDialogProps {
  title: string;
  bankForm: BankForm;
  onClose: () => void;
}

export function BankFormDialog({ title, bankForm, onClose }: BankFormDialogProps) {
  const { t } = useTranslation();
  const { title: screenTitle } = useScreenTexts(SCREEN.BANKS);
  const formId = useId();
  const { form, submit, errorOf, isPending, alertMessage } = bankForm;

  return (
    <Dialog
      title={title}
      eyebrow={screenTitle}
      layout="panel"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={BUTTON_STYLE.secondary}>
            {t("dialog.cancel")}
          </button>
          <button
            type="submit"
            form={formId}
            aria-disabled={isPending}
            aria-busy={isPending}
            className={BUTTON_STYLE.primary}
          >
            {t("dialog.save")}
          </button>
        </>
      }
    >
      <Alert tone="error">{alertMessage}</Alert>
      <form id={formId} noValidate onSubmit={(event) => void submit(event)}>
        <BankFields form={form} errorOf={errorOf} />
      </form>
    </Dialog>
  );
}
