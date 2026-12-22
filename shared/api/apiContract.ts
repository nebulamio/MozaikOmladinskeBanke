import type { ErrorKeyValue } from "../constants/errorKeys.const";

/** Jedini oblik greške koji API vraća. `error` je engleski opis za log; korisnik vidi poruku po `errorKey`. */
export interface ApiErrorBody {
  error: string;
  errorKey: ErrorKeyValue;
}
