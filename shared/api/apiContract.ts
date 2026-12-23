import type { ErrorKeyValue } from "../constants/errorKeys.const";

/** Prva greška za svako polje forme. */
export type FieldErrors = Record<string, ErrorKeyValue>;

/** Jedini oblik greške koji API vraća. `error` je engleski opis za log; korisnik vidi poruku po `errorKey`. */
export interface ApiErrorBody {
  error: string;
  errorKey: ErrorKeyValue;
  /** Greške po polju forme, samo uz VALIDATION_FAILED. */
  fields?: FieldErrors;
}
