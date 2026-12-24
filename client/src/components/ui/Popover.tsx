import { useEffect, useId, useRef, useState, type ReactNode } from "react";

interface PopoverProps {
  label: string;
  buttonClassName: string;
  /** Širina kartice od `sm` naviše; na telefonu je široka koliko i prvi pozicionirani okvir. */
  panelClassName?: string;
  /** Sadržaj dugmeta. */
  trigger: ReactNode;
  children: (close: () => void) => ReactNode;
}

/** Dugme koje otvara karticu; zatvara je Escape, klik ili prelazak tastaturom izvan nje. */
export function Popover({ label, buttonClassName, panelClassName = "sm:w-80", trigger, children }: PopoverProps) {
  const panelId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  /** Fokus se vraća na dugme; na novoj stranici ga zatim preuzme naslov. */
  function close(): void {
    setIsOpen(false);
    button.current?.focus();
  }

  useEffect(() => {
    if (!isOpen) return;
    function closeOutside({ target }: Event): void {
      if (target instanceof Node && !container.current?.contains(target)) setIsOpen(false);
    }
    function closeOnEscape({ key }: KeyboardEvent): void {
      if (key === "Escape") close();
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div ref={container} className="shrink-0 sm:relative">
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen(!isOpen)}
        className={buttonClassName}
      >
        {trigger}
      </button>
      {/* Ostaje u DOM-u i zatvoren, da se odjava koja traje ne prekine i ne pošalje ponovo. */}
      <div
        id={panelId}
        hidden={!isOpen}
        className={`absolute top-full mt-2 overflow-hidden rounded-panel border border-divider bg-card shadow-raised [&_:focus-visible]:-outline-offset-2 max-sm:inset-x-3 sm:right-0 ${panelClassName}`}
      >
        {children(close)}
      </div>
    </div>
  );
}
