import { useEffect, useRef } from "react";

/** Šta uraditi na „Nazad“ dok ima nesačuvanih izmjena; pita zadnji otvoren, npr. prozor bloka iznad stranice. */
const backCatchers: ((event: PopStateEvent) => void)[] = [];

// Prijavljuje se pri učitavanju modula, prije rutera: slušaoci na `window` rade redom kojim su prijavljeni,
// a ruter bi uklonio editor prije pitanja.
window.addEventListener("popstate", (event) => backCatchers.at(-1)?.(event));

/** Dok ima nesačuvanih izmjena, link i „Nazad“ prvo pitaju (`onLeave`), a zatvaranje kartice pita browser. */
export function useUnsavedChanges(hasChanges: boolean, onLeave: (path: string) => void): void {
  // Kroz ref: ponovna prijava pri svakom prikazu stranice bi je stavila ispred otvorenog prozora bloka.
  const latestOnLeave = useRef(onLeave);
  useEffect(() => {
    latestOnLeave.current = onLeave;
  });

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
      latestOnLeave.current(link.pathname + link.search + link.hash);
    }

    const editorUrl = window.location.href;
    const catchBack = (event: PopStateEvent) => {
      const { pathname, search, hash } = window.location;
      event.stopImmediatePropagation();
      window.history.pushState(null, "", editorUrl);
      latestOnLeave.current(pathname + search + hash);
    };
    backCatchers.push(catchBack);

    window.addEventListener("beforeunload", warnBrowser);
    // Mora stići prije obrade u samom linku.
    document.addEventListener("click", catchLink, { capture: true });
    return () => {
      window.removeEventListener("beforeunload", warnBrowser);
      backCatchers.splice(backCatchers.indexOf(catchBack), 1);
      document.removeEventListener("click", catchLink, { capture: true });
    };
  }, [hasChanges]);
}
