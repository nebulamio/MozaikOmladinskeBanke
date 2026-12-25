import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FLOATING_BUTTON_STYLE } from "../../components/ui/buttonStyles";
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
        className={`${FLOATING_BUTTON_STYLE} right-0 bottom-4 flex min-h-12 items-center justify-center rounded-l-panel bg-accent px-4 font-bold text-ink shadow-panel transition-[width,filter] duration-200 hover:brightness-105 motion-safe:animate-dock-in lg:top-1/2 lg:bottom-auto lg:w-11.5 lg:-translate-y-1/2 lg:px-0 lg:py-5 lg:hover:w-13.5`}
      >
        <span className="lg:rotate-180 lg:[writing-mode:vertical-rl]">{t("nav.waiting")}</span>
      </button>
      {isOpen && (
        <Dialog title={t("nav.waiting")} layout="side" onClose={() => setIsOpen(false)}>
          <p className="py-6 text-center text-muted">{t("placeholder.waiting")}</p>
        </Dialog>
      )}
    </>
  );
}
