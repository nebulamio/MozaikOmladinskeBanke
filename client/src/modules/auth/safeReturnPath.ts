/** Izmišljeno porijeklo: ako ga adresa promijeni, vodila bi izvan aplikacije. */
const APP_ORIGIN = "https://app.invalid";
/** `//` i `/\` (i kodirano) na početku browser ili server mogu pročitati kao adresu drugog sajta. */
const OTHER_HOST_PATTERN = /^\/(?:[/\\]|%2f|%5c)/i;

/**
 * Putanja na koju se osoba vraća poslije prijave ili `null` kad vrijednost ne vodi na stranicu aplikacije.
 * Vrijednost stiže iz adrese, pa je može napisati bilo ko: smije biti samo putanja unutar aplikacije.
 */
export function safeReturnPath(value: string | null): string | null {
  if (!value?.startsWith("/")) return null;
  // `URL` čita vrijednost isto kao browser: uklanja nove redove i tabove, a `\` pretvara u `/`.
  if (!URL.canParse(value, APP_ORIGIN)) return null;
  const url = new URL(value, APP_ORIGIN);
  if (url.origin !== APP_ORIGIN) return null;
  const path = url.pathname + url.search + url.hash;
  return OTHER_HOST_PATTERN.test(path) ? null : path;
}
