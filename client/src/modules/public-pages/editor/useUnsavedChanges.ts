import { useEffect } from "react";

/** Šta uraditi na „Nazad“ dok ima nesačuvanih izmjena. */
let catchBack: ((event: PopStateEvent) => void) | null = null;

// Prijavljuje se pri učitavanju modula, prije rutera: slušaoci na `window` rade redom kojim su prijavljeni,
// a ruter bi uklonio editor prije pitanja.
window.addEventListener("popstate", (event) => catchBack?.(event));

/** Dok ima nesačuvanih izmjena, link i „Nazad“ prvo pitaju (`onLeave`), a zatvaranje kartice pita browser. */
export function useUnsavedChanges(hasChanges: boolean, onLeave: (path: string) => void): void {
  useEffect(() => {
    if (!hasChanges) return;

    function warnBrowser(event: BeforeUnloadEvent): void {
      event.preventDefault();
    }

    function catchLink(event: MouseEvent): void {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || link.target === "_blank" || link.origin !== window.location.origin) return;
      // Link iz wouter-a tada ne mijenja stranicu, a njegov `onClick` (zatvaranje menija) i dalje radi.
      event.preventDefault();
      onLeave(link.pathname + link.search + link.hash);
    }

    const editorUrl = window.location.href;
    catchBack = (event) => {
      const { pathname, search, hash } = window.location;
      event.stopImmediatePropagation();
      window.history.pushState(null, "", editorUrl);
      onLeave(pathname + search + hash);
    };

    window.addEventListener("beforeunload", warnBrowser);
    // Mora stići prije obrade u samom linku.
    document.addEventListener("click", catchLink, { capture: true });
    return () => {
      window.removeEventListener("beforeunload", warnBrowser);
      catchBack = null;
      document.removeEventListener("click", catchLink, { capture: true });
    };
  }, [hasChanges, onLeave]);
}
