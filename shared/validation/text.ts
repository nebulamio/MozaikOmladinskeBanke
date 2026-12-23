import { z } from "zod";
import type { ErrorKeyValue } from "../constants/errorKeys.const";

/** Nevidljivi znakovi ne smiju proći kao tekst, a Postgres odbija NUL i nepotpune parove znakova (`\p{Cs}`). */
export function cleanCharacters(value: string): string {
  return value.replace(/[\p{Cf}\p{Cs}]/gu, "").replace(/\p{Cc}/gu, " ");
}

export function cleanText(value: string): string {
  return cleanCharacters(value).trim();
}

export function requiredText(required: ErrorKeyValue, tooLong: ErrorKeyValue, maxLength: number) {
  return z.string({ error: required }).overwrite(cleanText).min(1, { error: required }).max(maxLength, { error: tooLong });
}
