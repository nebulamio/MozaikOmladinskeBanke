import type { FieldErrors } from "@shared/api/apiContract";
import type { ErrorKeyValue } from "@shared/constants/errorKeys.const";
import type { HttpStatus } from "./httpStatus.const";

/**
 * Jedina greška koja stiže do korisnika: engleski opis, HTTP status i ErrorKey.
 * Ne zavisi od Expressa, pa je servisi smiju bacati.
 */
export class AppError extends Error {
  constructor(
    message: string,
    readonly status: HttpStatus,
    readonly errorKey: ErrorKeyValue,
    /** Greške po polju forme, samo uz VALIDATION_FAILED. */
    readonly fields?: FieldErrors,
  ) {
    super(message);
    this.name = "AppError";
  }
}
