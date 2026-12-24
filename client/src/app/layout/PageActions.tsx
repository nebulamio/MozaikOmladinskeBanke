import type { ReactNode } from "react";
import { createPortal } from "react-dom";

const SLOT_ID = "page-actions";

/** Mjesto prije sadržaja stranice, da se do plutajućih dugmadi tastaturom dođe odmah. */
export function PageActionsSlot() {
  return <div id={SLOT_ID} />;
}

/** Plutajuća dugmad stranice. Izvan `@container`, jer bi se `fixed` u nekim browserima računao od njega, a ne od ekrana. */
export function PageActions({ children }: { children: ReactNode }) {
  return createPortal(children, document.getElementById(SLOT_ID) ?? document.body);
}
