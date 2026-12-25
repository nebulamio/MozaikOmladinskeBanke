import { useEffect, type FormEvent, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Alert } from "../../../components/ui/Alert";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";

interface YearFormProps {
  submit: (event: FormEvent) => Promise<void>;
  isPending: boolean;
  isDirty: boolean;
  alertMessage: string | null;
  /** Slika se još šalje; do tada se ne može sačuvati. */
  isUploading?: boolean;
  /** Vraća zadnje sačuvano. */
  onUndo: () => void;
  onDirtyChange: (isDirty: boolean) => void;
  children: ReactNode;
}

/** Okvir forme u panelu godine: panel ostaje otvoren poslije čuvanja, a dugmad su uvijek na dnu. */
export function YearForm(props: YearFormProps) {
  const { submit, isPending, isDirty, isUploading = false, alertMessage, onUndo, onDirtyChange, children } = props;
  const { t } = useTranslation();
  useEffect(() => {
    onDirtyChange(isDirty);
    return () => onDirtyChange(false);
  }, [isDirty, onDirtyChange]);

  return (
    <form
      noValidate
      onSubmit={(event) => (isDirty && !isUploading ? void submit(event) : event.preventDefault())}
      // Traka s dugmadima ne smije prekriti polje do kojeg se skrola ni grešku ispod njega.
      className="[&_:is(input,textarea)]:scroll-mb-40"
    >
      <Alert tone="error">{alertMessage}</Alert>
      {children}
      <div className="sticky -bottom-4 z-10 -mx-4 mt-6 -mb-4 flex justify-end gap-2 border-t border-divider bg-card px-4 py-3">
        <button
          type="button"
          onClick={() => isDirty && !isPending && onUndo()}
          aria-disabled={!isDirty || isPending}
          className={BUTTON_STYLE.secondary}
        >
          {t("dialog.undo")}
        </button>
        <button type="submit" aria-disabled={!isDirty || isPending || isUploading} aria-busy={isPending} className={BUTTON_STYLE.primary}>
          {t("dialog.save")}
        </button>
      </div>
    </form>
  );
}
