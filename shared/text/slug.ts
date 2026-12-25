import { SLUG_MAX_LENGTH } from "../constants/slug.const";

const PLAIN_LETTER: Readonly<Record<string, string>> = { š: "s", č: "c", ć: "c", ž: "z", đ: "d" };

/** Javna adresa poziva iz naslova, po pravilu starog sistema: „Poziv za Čapljinu 2027“ → `poziv-za-capljinu-2027`. */
export function slugFromTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[ščćžđ]/g, (letter) => PLAIN_LETTER[letter] ?? letter)
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-")
    .slice(0, SLUG_MAX_LENGTH)
    .replace(/^-+|-+$/g, "");
}

/**
 * Adresa u kojoj je svaki znak osim slova i brojeva crtica: „Mladi/Zajednica“ → `mladi-zajednica`.
 * Tako su je u starom sistemu pravili članci, kategorije i kvizovi.
 */
export function dashedSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("đ", "d")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, SLUG_MAX_LENGTH)
    .replace(/^-+|-+$/g, "");
}
