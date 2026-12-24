/** Ruter ne razlikuje velika i mala slova ni kosu crtu na kraju, pa ne smije nijedna provjera adrese. */
export function normalizePath(path: string): string {
  return path.toLowerCase().replace(/\/$/, "") || "/";
}
