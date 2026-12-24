const COMMENT = /<!--[\s\S]*?-->/g;
const LINE_BREAK = /<br\b[^>]*>/gi;
const PARAGRAPH_END = /<\/(?:p|figure)>/gi;
const TAG = /<\/?[a-z][^>]*>/gi;

/** Dio opisa je u stari sistem došao iz WordPressa; ostaje samo tekst, s istim pasusima. */
export function htmlToText(value: string): string {
  return value
    .replace(COMMENT, "")
    .replace(LINE_BREAK, "\n")
    .replace(PARAGRAPH_END, "\n\n")
    .replace(TAG, "")
    .replace(/[^\S\n]*\n[^\S\n]*/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export const hasImage = (value: string): boolean => /<img\b/i.test(value);
