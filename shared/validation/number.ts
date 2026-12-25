export const COUNT_PATTERN = /^\d+$/;

/** Tekst iz forme u broj: prazno je `null`, a neispravno `NaN`, koji shema odbija. */
export function parseNumber(value: unknown, pattern: RegExp): unknown {
  if (typeof value !== "string") return value;
  const text = value.trim();
  if (text === "") return null;
  return pattern.test(text) ? Number(text.replace(",", ".")) : Number.NaN;
}
