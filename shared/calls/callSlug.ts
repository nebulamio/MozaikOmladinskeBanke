import { CALL_SLUG_MAX_LENGTH } from "../constants/call.const";

const PLAIN_LETTER: Readonly<Record<string, string>> = { š: "s", č: "c", ć: "c", ž: "z", đ: "d" };

/** Javna adresa poziva iz njegovog naslova, po pravilu starog sistema: „Poziv za Čapljinu 2027“ → `poziv-za-capljinu-2027`. */
export function slugFromTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[ščćžđ]/g, (letter) => PLAIN_LETTER[letter] ?? letter)
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-")
    .slice(0, CALL_SLUG_MAX_LENGTH)
    .replace(/^-+|-+$/g, "");
}
