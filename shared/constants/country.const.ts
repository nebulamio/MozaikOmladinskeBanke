/** Ova zemlja se ne može ukloniti s liste, da domaće osobe nikad ne ostanu bez pristupa. */
export const ALWAYS_ALLOWED_COUNTRY = "BA";

/** Lista s kojom sistem kreće; poslije je uređuje system admin. */
export const INITIAL_ALLOWED_COUNTRIES = [
  // Region
  "BA", "HR", "RS", "ME", "MK",
  // Evropska unija
  "AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "ES", "FI", "FR", "GR", "HU", "IE", "IT", "LT", "LU", "LV", "MT",
  "NL", "PL", "PT", "RO", "SE", "SI", "SK",
  // Ostalo
  "US", "GB", "TR", "QA",
] as const;

/** ISO kod od dva velika slova. */
export const COUNTRY_CODE_PATTERN = /^[A-Z]{2}$/;
export const COUNTRY_CODE_LENGTH = 2;
