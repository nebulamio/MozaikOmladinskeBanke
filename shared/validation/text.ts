import { z } from "zod";
import { ErrorKey, type ErrorKeyValue } from "../constants/errorKeys.const";

/** Boja kako je daje polje za izbor boje u browseru. */
export const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/;

/**
 * Nevidljivi znakovi ne smiju proći kao tekst, a Postgres odbija NUL i nepotpune parove znakova (`\p{Cs}`).
 * U+FFFE i U+FFFF nisu dozvoljeni u XML-u, pa bi Excel fajl s njima bio neispravan.
 */
export function cleanCharacters(value: string): string {
  return value.replace(/[\p{Cf}\p{Cs}\uFFFE\uFFFF]/gu, "").replace(/\p{Cc}/gu, " ");
}

export function cleanText(value: string): string {
  return cleanCharacters(value).trim();
}

/** Kao `cleanText`, ali novi redovi ostaju. */
export function cleanMultilineText(value: string): string {
  return value
    .split(/\r\n?|\n/)
    .map((line) => cleanCharacters(line).trimEnd())
    .join("\n")
    .trim();
}

/** Prazno polje se čuva kao `null`; shema prima i već pripremljenu vrijednost, jer je klijent šalje takvu. */
export function optionalText(maxLength: number, clean: (value: string) => string = cleanText) {
  return z
    .string()
    .overwrite(clean)
    .max(maxLength, { error: ErrorKey.VALIDATION.TEXT_TOO_LONG })
    .nullable()
    .transform((value) => value || null);
}

interface TextBounds {
  min: number;
  max: number;
  tooShort: ErrorKeyValue;
  tooLong: ErrorKeyValue;
  clean?: (value: string) => string;
}

/** Dužina se mjeri na sređenom tekstu, jer se takav upisuje u bazu. */
export function boundedText({ min, max, tooShort, tooLong, clean = cleanText }: TextBounds) {
  return z.string({ error: tooShort }).overwrite(clean).min(min, { error: tooShort }).max(max, { error: tooLong });
}

export function requiredText(
  required: ErrorKeyValue,
  tooLong: ErrorKeyValue,
  maxLength: number,
  clean: (value: string) => string = cleanText,
) {
  return boundedText({ min: 1, max: maxLength, tooShort: required, tooLong, clean });
}
