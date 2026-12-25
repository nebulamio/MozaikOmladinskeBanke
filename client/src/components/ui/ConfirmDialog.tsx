import { useId } from "react";
import { useTranslation } from "react-i18next";
import { getApiErrorMessage } from "../../api/getApiErrorMessage";
import { useSingleMutation } from "../../api/useSingleMutation";
import { Alert } from "./Alert";
import { BUTTON_STYLE } from "./buttonStyles";
import { Dialog } from "./Dialog";

interface ConfirmDialogProps {
  title: string;
  /** Šta će se desiti. */
  text: string;
  confirmLabel: string;
  isDangerous?: boolean;
  /** Šalje zahtjev; greška ostaje u dijalogu. */
  onConfirm: () => Promise<void>;
  onDone: () => unknown;
  onClose: () => void;
}

export function ConfirmDialog(props: ConfirmDialogProps) {
  const { title, text, confirmLabel, isDangerous = false, onConfirm, onDone, onClose } = props;
  const { t } = useTranslation();
  const textId = useId();
  const { run, isPending, error } = useSingleMutation(onConfirm, onDone);

  return (
    <Dialog
      title={title}
      layout="center"
      describedBy={textId}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={BUTTON_STYLE.secondary}>
            {t("dialog.cancel")}
          </button>
          <button
            type="button"
            onClick={run}
            aria-disabled={isPending}
            className={isDangerous ? BUTTON_STYLE.danger : BUTTON_STYLE.primary}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <Alert tone="error">{error && getApiErrorMessage(error)}</Alert>
      <p id={textId} className="wrap-anywhere">{text}</p>
    </Dialog>
  );
}
