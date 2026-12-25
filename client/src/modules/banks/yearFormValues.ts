import type { BankYearDetails } from "@shared/validation/bankYear.schema";

/** Podaci sa servera kao tekst u poljima; iznos ima decimalni zarez. */
export function toFieldTexts<TField extends string>(values: Record<TField, string | number | null>): Record<TField, string> {
  const texts = Object.entries<string | number | null>(values).map(([field, value]) => [
    field,
    typeof value === "number" ? String(value).replace(".", ",") : (value ?? ""),
  ]);
  return Object.fromEntries(texts) as Record<TField, string>;
}

/** Podaci godine za formu: logotipi ostaju slike, a sve ostalo je tekst. */
export function toDetailsValues({ logoBank, logoMunicipality, ...texts }: BankYearDetails) {
  return { ...toFieldTexts(texts), logoBank, logoMunicipality };
}
