import { useEffect, useRef } from "react";

/**
 * Server upisuje `canonical` za adresu s koje je aplikacija otvorena. Poslije prelaska na drugi ekran taj link
 * više ne važi, a telefoni dijele upravo njega umjesto adrese na kojoj je osoba.
 */
export function useServerCanonical(location: string): void {
  const openedAt = useRef(location);
  useEffect(() => {
    if (location !== openedAt.current) document.querySelector("link[rel=canonical]")?.remove();
  }, [location]);
}
