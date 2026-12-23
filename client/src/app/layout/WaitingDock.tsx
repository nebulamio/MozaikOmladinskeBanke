import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Dialog } from "../../components/ui/Dialog";

/** „Šta čeka mene“ uz desnu ivicu. Privremeno bez stavki, dok ne dođu moduli koji ih daju. */
export function WaitingDock() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className="fixed right-0 bottom-4 z-5 flex min-w-8 items-center justify-center rounded-l-panel border border-r-0 border-divider bg-card px-1.5 py-4 text-hint font-semibold shadow-panel transition-colors hover:bg-row lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2"
      >
        <span aria-hidden="true" className="absolute inset-y-3.5 left-0 w-0.75 rounded-r bg-brand" />
        <span className="rotate-180 [writing-mode:vertical-rl]">{t("nav.waiting")}</span>
      </button>
      {isOpen && (
        <Dialog title={t("nav.waiting")} layout="side" onClose={() => setIsOpen(false)}>
          <p className="py-6 text-center text-muted">{t("placeholder.waiting")}</p>
        </Dialog>
      )}
    </>
  );
}
