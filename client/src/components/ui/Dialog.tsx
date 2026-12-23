import { useEffect, useId, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ICON_BUTTON_STYLE } from "./buttonStyles";
import { CloseIcon } from "./icons";

const WIDTH_STYLE = { form: "max-w-form", page: "max-w-page" } as const;

interface DialogProps {
  title: string;
  width: keyof typeof WIDTH_STYLE;
  onClose: () => void;
  children: ReactNode;
  /** Dugmad koja ostaju vidljiva dok se sadržaj skrola. */
  footer?: ReactNode;
}

/** Otvoren je dok je u DOM-u. `<dialog>` sam drži fokus unutra, zatvara se na Escape i vraća fokus na dugme. */
export function Dialog({ title, width, onClose, children, footer }: DialogProps) {
  const { t } = useTranslation();
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    const opener = document.activeElement;
    element?.showModal();
    return () => {
      element?.close();
      // Red s dugmetom može nestati s liste poslije izmjene; tada fokus ide na naslov ekrana.
      const target = opener?.isConnected ? opener : document.querySelector("h1");
      if (target instanceof HTMLElement) target.focus();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className={`m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] flex-col rounded-card border border-line bg-card text-ink shadow-lg open:flex backdrop:bg-ink/40 ${WIDTH_STYLE[width]}`}
    >
      <div className="flex items-start justify-between gap-3 border-b border-line p-4">
        <h2 id={titleId} className="min-w-0 self-center font-heading text-lg font-bold wrap-anywhere">
          {title}
        </h2>
        <button type="button" onClick={onClose} aria-label={t("dialog.close")} className={ICON_BUTTON_STYLE}>
          <CloseIcon />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
      {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line p-4">{footer}</div>}
    </dialog>
  );
}
