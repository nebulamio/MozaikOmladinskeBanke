import { z } from "zod";
import type { ErrorKeyValue } from "../constants/errorKeys.const";

/** Nevidljivi znakovi ne smiju proći kao tekst, a Postgres odbija NUL i nepotpune parove znakova (`\p{Cs}`). */
export function cleanCharacters(value: string): string {
  return value.replace(/[\p{Cf}\p{Cs}]/gu, "").replace(/\p{Cc}/gu, " ");
}

export function cleanText(value: string): string {
  return cleanCharacters(value).trim();
}

/** Dužina se mjeri na sređenom tekstu, jer se takav upisuje u bazu. */
export function requiredText(
  required: ErrorKeyValue,
  tooLong: ErrorKeyValue,
  maxLength: number,
  clean: (value: string) => string = cleanText,
) {
  return z.string({ error: required }).overwrite(clean).min(1, { error: required }).max(maxLength, { error: tooLong });
}
