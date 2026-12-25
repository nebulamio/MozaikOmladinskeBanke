import { useEffect, useId, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ICON_BUTTON_STYLE } from "./buttonStyles";
import { AnnouncerProvider } from "./Announcer";
import { CloseIcon } from "./icons";

const BELOW_HEADER = "top-header bottom-0 h-auto max-h-none backdrop:top-header";

const LAYOUT_STYLE = {
  /** Kratko pitanje na sredini ekrana. */
  center:
    "m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-form rounded-panel border border-divider bg-card",
  /** Pregled i uređivanje: s desne strane, a na uskom ekranu preko cijele širine. */
  panel: `${BELOW_HEADER} right-0 left-auto m-0 w-full max-w-none bg-card shadow-side lg:w-[70%] lg:rounded-l-shell motion-safe:transition-transform motion-safe:duration-200 starting:open:translate-x-full`,
  /** Uska traka s desne strane, npr. „Šta čeka mene“. */
  side: `${BELOW_HEADER} right-0 left-auto m-0 w-90 max-w-[94vw] rounded-l-shell bg-card shadow-side motion-safe:transition-transform motion-safe:duration-200 starting:open:translate-x-full`,
  /** Meni na uskom ekranu: preko cijele visine, a na telefonu i preko cijele širine. */
  drawer: `inset-y-0 right-auto left-0 m-0 h-dvh max-h-none w-full max-w-100 bg-navy motion-safe:transition-transform motion-safe:duration-200 starting:open:-translate-x-full`,
} as const;

const HEAD_STYLE = {
  center: "border-b border-divider p-4",
  panel: "border-b border-divider p-4",
  side: "border-b border-divider p-4",
  drawer: "bg-card py-2.5 pr-3 pl-5",
} as const satisfies Record<keyof typeof LAYOUT_STYLE, string>;

interface DialogProps {
  title: string;
  /** Mali tekst iznad naslova. */
  eyebrow?: string;
  layout: keyof typeof LAYOUT_STYLE;
  /** `id` teksta koji čitač ekrana čita uz naslov pri otvaranju. */
  describedBy?: string;
  onClose: () => void;
  /** Zatvaranje trenutno ne radi, npr. dok traje slanje forme. */
  isCloseDisabled?: boolean;
  children: ReactNode;
  /** Dugmad koja ostaju vidljiva dok se sadržaj skrola. */
  footer?: ReactNode;
}

/** Otvoren je dok je u DOM-u. `<dialog>` sam drži fokus unutra, zatvara se na Escape i vraća fokus na dugme. */
export function Dialog(props: DialogProps) {
  const { title, eyebrow, layout, describedBy, onClose, isCloseDisabled = false, children, footer } = props;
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
      // Kad se dva prozora zatvore zajedno, vanjski je fokus već vratio na svoje dugme.
      const target = opener?.isConnected ? opener : document.activeElement === document.body && document.querySelector("h1");
      if (target instanceof HTMLElement) target.focus();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      aria-describedby={describedBy}
      onCancel={(event) => {
        // Isti događaj stiže i iz prozora otvorenog unutar ovog i iz polja za fajl kad osoba odustane od izbora.
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        // Chrome poslije više uzastopnih Escape zatvori prozor iako je `cancel` spriječen, pa se Escape hvata ranije.
        // Spriječen je već ako ga je obradilo polje ili prozor otvoren unutar ovog.
        if (event.key !== "Escape" || event.defaultPrevented || event.nativeEvent.isComposing) return;
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        // Isto na telefonu, dugmetom Nazad: dok je komponenta tu, prozor mora ostati vidljiv.
        const element = event.currentTarget;
        if (event.target === element && element.isConnected && !element.open) element.showModal();
      }}
      className={`fixed flex-col text-ink open:flex backdrop:bg-ink/40 ${LAYOUT_STYLE[layout]}`}
    >
      <div className={`flex items-start justify-between gap-3 ${HEAD_STYLE[layout]}`}>
        <div className="min-w-0 self-center">
          {eyebrow && <p className="text-hint wrap-anywhere text-muted">{eyebrow}</p>}
          <h2 id={titleId} className="font-heading text-lg font-bold wrap-anywhere max-sm:line-clamp-2">
            {title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t("dialog.close")}
          aria-disabled={isCloseDisabled}
          className={ICON_BUTTON_STYLE}
        >
          <CloseIcon />
        </button>
      </div>
      {/* Dok je prozor otvoren, čitač ekrana ne čita ostatak stranice, pa prozor ima svoju oblast za najave. */}
      <AnnouncerProvider>
        <div className={`min-h-0 flex-1 overflow-y-auto ${layout === "drawer" ? "" : "p-4"}`}>{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-divider px-4 py-3">{footer}</div>}
      </AnnouncerProvider>
    </dialog>
  );
}
