/** Podaci sa servera kao tekst u poljima; iznos ima decimalni zarez. */
export function toFieldTexts<TField extends string>(values: Record<TField, string | number | null>): Record<TField, string> {
  const texts = Object.entries<string | number | null>(values).map(([field, value]) => [
    field,
    typeof value === "number" ? String(value).replace(".", ",") : (value ?? ""),
  ]);
  return Object.fromEntries(texts) as Record<TField, string>;
}
