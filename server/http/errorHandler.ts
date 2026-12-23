import type { ErrorRequestHandler, RequestHandler } from "express";
import type { ApiErrorBody } from "@shared/api/apiContract";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { AppError } from "../errors/AppError";
import { describeError } from "../errors/describeError";
import { HTTP_STATUS } from "../errors/httpStatus.const";

/** Nepoznata API ruta: JSON 404, nikad index.html klijenta. */
export const apiNotFound: RequestHandler = (_req, _res, next) => {
  next(new AppError("API route not found", HTTP_STATUS.NOT_FOUND, ErrorKey.COMMON.API_ROUTE_NOT_FOUND));
};

/** Greške koje Express i njegovi dodaci označe kao grešku klijenta (npr. loše kodiran URL). */
function getClientErrorStatus(error: unknown): number | null {
  if (typeof error !== "object" || error === null || !("status" in error)) return null;
  const { status } = error;
  const isClientError =
    typeof status === "number" && status >= HTTP_STATUS.BAD_REQUEST && status < HTTP_STATUS.INTERNAL_SERVER_ERROR;
  return isClientError ? status : null;
}

/** Mora biti zadnji middleware. Loguje se samo neočekivana greška; klijent nikad ne dobija detalje. */
export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) return next(error);

  if (error instanceof AppError) {
    const body: ApiErrorBody = { error: error.message, errorKey: error.errorKey, fields: error.fields };
    res.status(error.status).json(body);
    return;
  }

  const clientErrorStatus = getClientErrorStatus(error);
  if (clientErrorStatus !== null) {
    const isTooLarge = clientErrorStatus === HTTP_STATUS.PAYLOAD_TOO_LARGE;
    const errorKey = isTooLarge ? ErrorKey.COMMON.PAYLOAD_TOO_LARGE : ErrorKey.COMMON.BAD_REQUEST;
    const body: ApiErrorBody = { error: isTooLarge ? "Payload too large" : "Bad request", errorKey };
    res.status(clientErrorStatus).json(body);
    return;
  }

  // Nikad cijeli objekat: dodaci grešaka (tijelo zahtjeva, parametri upita) mogu nositi lične podatke.
  console.error("Unhandled error:", describeError(error));
  const body: ApiErrorBody = { error: "Internal server error", errorKey: ErrorKey.COMMON.INTERNAL_SERVER_ERROR };
  res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(body);
};
