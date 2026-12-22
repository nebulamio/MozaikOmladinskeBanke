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
  ) {
    super(message);
    this.name = "AppError";
  }
}
