import type { FieldErrors } from "@shared/api/apiContract";
import type { ErrorKeyValue } from "@shared/constants/errorKeys.const";

/** Server je odgovorio greškom. */
export class ApiError extends Error {
  constructor(
    readonly errorKey: ErrorKeyValue,
    readonly fields: FieldErrors,
    description: string,
  ) {
    super(description);
    this.name = "ApiError";
  }
}

/** Zahtjev nije stigao do servera ili odgovor nije stigao nazad. */
export class NetworkError extends Error {
  constructor(cause: unknown) {
    super("Network request failed", { cause });
    this.name = "NetworkError";
  }
}

export function hasErrorKey(error: unknown, key: ErrorKeyValue): error is ApiError {
  return error instanceof ApiError && error.errorKey === key;
}
