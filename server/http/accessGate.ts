import type { RequestHandler } from "express";
import { API_PREFIX } from "@shared/constants/apiRoutes.const";
import { DEFAULT_LOCALE } from "@shared/constants/locale.const";
import { ACCESS_REJECTED_TEXTS } from "@shared/i18n/accessRejectedTexts";
import { HTTP_STATUS } from "../errors/httpStatus.const";
import { escapeHtml } from "../lib/escapeHtml";
import { findRejection, REJECTION, type Rejection } from "../modules/security/accessRules.service";
import { recordRejectedVisit } from "../modules/security/rejectedVisit.service";
import { addressRejected, countryRejected } from "../modules/security/securityErrors";
import { getRequestContext } from "./requestContext";

const TEXTS = ACCESS_REJECTED_TEXTS[DEFAULT_LOCALE];
const REJECTED = {
  [REJECTION.ADDRESS]: { toError: addressRejected, texts: TEXTS.address },
  [REJECTION.COUNTRY]: { toError: countryRejected, texts: TEXTS.country },
} as const satisfies Record<Rejection["kind"], object>;

function renderPage({ title, text }: { title: string; text: string }): string {
  const [safeTitle, safeText] = [escapeHtml(title), escapeHtml(text)];
  return `<!doctype html>
<html lang="${DEFAULT_LOCALE}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${safeTitle}</title>
<body style="font-family: system-ui, sans-serif; max-width: 32rem; margin: 15vh auto; padding: 0 1rem; color: #1c1917">
<h1 style="font-size: 1.25rem">${safeTitle}</h1>
<p>${safeText}</p>
</body>
</html>`;
}

const isApiPath = (path: string) => path === API_PREFIX || path.startsWith(`${API_PREFIX}/`);

/** Odbija blokirane adrese i zemlje koje nisu dozvoljene: API dobija ErrorKey, a stranica kratku poruku. */
export const accessGate: RequestHandler = async (req, res, next) => {
  const context = getRequestContext(req);
  const rejection = await findRejection(context.ip);
  if (!rejection) return next();

  recordRejectedVisit(rejection, { context, method: req.method, path: req.path });
  // Blokada može isteći svaki čas, pa se odgovor nigdje ne čuva.
  res.set("Cache-Control", "no-store");
  const { toError, texts } = REJECTED[rejection.kind];
  if (isApiPath(req.path.toLowerCase())) return next(toError());
  res.status(HTTP_STATUS.FORBIDDEN).type("html").send(renderPage(texts));
};
