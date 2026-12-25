import { useId, type FormEvent, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Alert } from "../ui/Alert";
import { BUTTON_STYLE } from "../ui/buttonStyles";
import { Dialog } from "../ui/Dialog";

interface FormDialogProps {
  title: string;
  eyebrow: string;
  onSubmit: (event: FormEvent) => Promise<void>;
  isPending: boolean;
  /** Podaci forme se još učitavaju; do tada se ne može poslati. */
  isLoading?: boolean;
  alertMessage: string | null;
  /** Izostavljen: „Sačuvaj“. */
  submitLabel?: string;
  /** Lijevo od dugmadi u podnožju. */
  footerNote?: ReactNode;
  className?: string;
  children: ReactNode;
  onClose: () => void;
}

/** Forma u panelu s desne strane: poruka na vrhu, a „Odustani“ i „Sačuvaj“ uvijek vidljivi u podnožju. */
export function FormDialog(props: FormDialogProps) {
  const { title, eyebrow, onSubmit, isPending, isLoading = false, alertMessage, submitLabel, footerNote, className, children, onClose } = props;
  const { t } = useTranslation();
  const formId = useId();

  // Dok slanje traje, prozor ostaje otvoren: inače bi ishod stigao kad forme više nema.
  function closeWhenIdle(): void {
    if (!isPending) onClose();
  }

  function submitWhenLoaded(event: FormEvent): void {
    if (isLoading) return event.preventDefault();
    void onSubmit(event);
  }

  return (
    <Dialog
      title={title}
      eyebrow={eyebrow}
      layout="panel"
      onClose={closeWhenIdle}
      isCloseDisabled={isPending}
      footer={
        <>
          {footerNote}
          <button type="button" onClick={closeWhenIdle} aria-disabled={isPending} className={BUTTON_STYLE.secondary}>
            {t("dialog.cancel")}
          </button>
          <button
            type="submit"
            form={formId}
            aria-disabled={isPending || isLoading}
            aria-busy={isPending}
            className={BUTTON_STYLE.primary}
          >
            {submitLabel ?? t("dialog.save")}
          </button>
        </>
      }
    >
      <Alert tone="error">{alertMessage}</Alert>
      <form id={formId} noValidate onSubmit={submitWhenLoaded} className={className}>
        {children}
      </form>
    </Dialog>
  );
}
