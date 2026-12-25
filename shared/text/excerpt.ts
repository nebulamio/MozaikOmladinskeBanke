const ELLIPSIS = "…";

/** Tekst u jednom redu, najviše `maxLength` znakova; duži se siječe na kraju riječi i dobija tri tačke. */
export function excerpt(text: string, maxLength: number): string {
  const line = text.replace(/\s+/g, " ").trim();
  if (line.length <= maxLength) return line;
  const cut = line.slice(0, maxLength - ELLIPSIS.length + 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : -1)}${ELLIPSIS}`;
}
