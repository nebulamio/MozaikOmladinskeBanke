import type { RequestHandler } from "express";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { CSRF_HEADER } from "@shared/constants/session.const";
import { env } from "../config/env";
import { AppError } from "../errors/AppError";
import { HTTP_STATUS } from "../errors/httpStatus.const";

/** Ove metode nikad ne mijenjaju podatke. */
const SAFE_METHODS: ReadonlySet<string> = new Set(["GET", "HEAD", "OPTIONS"]);

/** Zahtjev koji mijenja podatke mora doći s naše adrese i iz našeg API klijenta. */
export const requireTrustedOrigin: RequestHandler = (req, _res, next) => {
  if (SAFE_METHODS.has(req.method)) return next();
  const isTrusted = req.get("origin") === env.APP_ORIGIN && req.get(CSRF_HEADER.name) === CSRF_HEADER.value;
  if (isTrusted) return next();
  next(new AppError("Request origin rejected", HTTP_STATUS.FORBIDDEN, ErrorKey.COMMON.REQUEST_ORIGIN_REJECTED));
};
