import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

interface PopoverProps {
  label: string;
  buttonClassName: string;
  /** Širina kartice u headeru od `sm` naviše (zadano `sm:w-80`); na telefonu je široka koliko i prvi pozicionirani okvir. */
  panelClassName?: string;
  /** `field`: kartica lebdi iznad stranice uz dugme, npr. uz polje filtera; ne pomjera sadržaj i okvir je ne odsiječe. */
  anchor?: "header" | "field";
  /** Naziv kartice za čitač ekrana, kad je `anchor` `field`. */
  panelLabel?: string;
  /** Sadržaj dugmeta. */
  trigger: ReactNode;
  children: (close: () => void) => ReactNode;
}

const ANCHOR_STYLE = {
  header: {
    container: "shrink-0 sm:relative",
    panel: "absolute top-full mt-2 overflow-hidden max-sm:inset-x-3 sm:right-0 [&_:focus-visible]:-outline-offset-2",
    width: "sm:w-80",
  },
  field: { container: "", panel: "fixed z-50 overflow-y-auto", width: "" },
} as const;

/** Kartica uz polje, u pikselima: najveća širina, razmak od ivice ekrana i od dugmeta. */
const FIELD_PANEL = { maxWidth: 336, edge: 12, gap: 8 } as const;

/** Ispod dugmeta; iznad njega kad ispod nema mjesta, a iznad ima. */
function placeByButton(button: HTMLElement, panel: HTMLElement): CSSProperties {
  const { maxWidth, edge, gap } = FIELD_PANEL;
  const rect = button.getBoundingClientRect();
  const width = Math.min(maxWidth, window.innerWidth - 2 * edge);
  const left = Math.min(Math.max(rect.left, edge), window.innerWidth - width - edge);
  const maxHeight = window.innerHeight - 2 * edge;
  const height = Math.min(panel.scrollHeight, maxHeight);
  const below = rect.bottom + gap;
  const fitsBelow = below + height <= window.innerHeight - edge;
  // Kad ne stane ni ispod ni iznad, ostaje unutar ekrana i skroluje se.
  const top = fitsBelow ? below : Math.max(edge, Math.min(rect.top - gap - height, window.innerHeight - edge - height));
  return { top, left, width, maxHeight };
}

const FOCUSABLE = "button, select, input, a[href], [tabindex]";

/** Elementi kartice do kojih dolazi Tab, redom. */
function tabStops(panel: HTMLElement): HTMLElement[] {
  return [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (element) => element.tabIndex >= 0 && !element.matches(":disabled") && element.offsetParent !== null,
  );
}

/** Dugme koje otvara karticu; zatvara je Escape, klik ili prelazak tastaturom izvan nje. */
export function Popover({
  label,
  buttonClassName,
  panelClassName,
  anchor = "header",
  panelLabel,
  trigger,
  children,
}: PopoverProps) {
  const panelId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<CSSProperties>();
  const container = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const isFloating = anchor === "field";

  /** Fokus se vraća na dugme; na novoj stranici ga zatim preuzme naslov. */
  function close(): void {
    setIsOpen(false);
    button.current?.focus();
  }

  useEffect(() => {
    if (!isOpen) return;
    function closeOutside({ target }: Event): void {
      if (!(target instanceof Node)) return;
      if (!container.current?.contains(target) && !panel.current?.contains(target)) setIsOpen(false);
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

  // Kartica prati dugme i dok se stranica pomjera ili mijenja širinu, i kad joj se promijeni visina (mjesec sa šest sedmica).
  useLayoutEffect(() => {
    if (!isOpen || !isFloating) return;
    function place(): void {
      if (button.current && panel.current) setPosition(placeByButton(button.current, panel.current));
    }
    place();
    panel.current?.focus();
    const resizes = new ResizeObserver(place);
    if (panel.current) resizes.observe(panel.current);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      resizes.disconnect();
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [isOpen, isFloating]);

  /** Kartica je na kraju dokumenta, pa Tab s njenog kraja i Shift+Tab s početka vraćaju na dugme, kao da je uz njega. */
  function keepTabOrder(event: ReactKeyboardEvent<HTMLDivElement>): void {
    if (event.key !== "Tab" || !panel.current) return;
    const stops = tabStops(panel.current);
    const active = document.activeElement;
    if (event.shiftKey && (active === panel.current || active === stops[0])) {
      event.preventDefault();
      close();
    } else if (!event.shiftKey && active === stops.at(-1)) {
      // Bez `preventDefault`: browser s dugmeta nastavlja na sljedeće polje.
      close();
    }
  }

  const card = (
    // Ostaje u DOM-u i zatvoren, da se odjava koja traje ne prekine i ne pošalje ponovo.
    <div
      ref={panel}
      id={panelId}
      hidden={!isOpen}
      role={isFloating ? "dialog" : undefined}
      aria-label={isFloating ? panelLabel : undefined}
      tabIndex={isFloating ? -1 : undefined}
      style={isFloating ? position : undefined}
      onKeyDown={isFloating ? keepTabOrder : undefined}
      className={`rounded-panel border border-divider bg-card shadow-raised ${ANCHOR_STYLE[anchor].panel} ${panelClassName ?? ANCHOR_STYLE[anchor].width}`}
    >
      {children(close)}
    </div>
  );

  return (
    <div ref={container} className={ANCHOR_STYLE[anchor].container}>
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-haspopup={isFloating ? "dialog" : undefined}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen(!isOpen)}
        className={buttonClassName}
      >
        {trigger}
      </button>
      {/* Izvan okvira stranice, da je `overflow-hidden` ne odsiječe; fokus pri otvaranju prelazi u karticu. */}
      {isFloating ? createPortal(card, document.body) : card}
    </div>
  );
}
