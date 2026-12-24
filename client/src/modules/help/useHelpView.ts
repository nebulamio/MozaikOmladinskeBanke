import { useSyncExternalStore } from "react";
import { DEFAULT_HELP_VIEW, HELP_VIEWS, type HelpView } from "./help.const";

/** `hashchange` javlja klik na link dijela, a ostale wouter kad se ista stranica otvori iz menija, bez `#`. */
const LOCATION_EVENTS = ["hashchange", "popstate", "pushState", "replaceState"] as const;

function subscribe(onChange: () => void): () => void {
  for (const event of LOCATION_EVENTS) window.addEventListener(event, onChange);
  return () => {
    for (const event of LOCATION_EVENTS) window.removeEventListener(event, onChange);
  };
}

function readView(): HelpView {
  const hash = window.location.hash.slice(1);
  return HELP_VIEWS.find((view) => view === hash) ?? DEFAULT_HELP_VIEW;
}

/** Izabrani dio stranice iz adrese; nepoznat ili prazan `#` daje prvu temu. */
export function useHelpView(): HelpView {
  return useSyncExternalStore(subscribe, readView);
}
