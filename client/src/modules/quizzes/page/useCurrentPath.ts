import { usePathname, useSearch } from "wouter/use-browser-location";

/** Stranica na kojoj je kviz (i kad je u bloku), da se osoba na nju vrati poslije prijave. */
export function useCurrentPath(): string {
  const pathname = usePathname();
  const search = useSearch();
  return pathname + search;
}
