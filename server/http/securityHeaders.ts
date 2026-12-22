import helmet from "helmet";
import type { RequestHandler } from "express";

/**
 * Sigurnosna zaglavlja. CSP se uključuje samo u produkciji: u razvoju Vite (HMR, React preamble)
 * ubacuje inline skripte koje bi stroga politika blokirala.
 */
export function securityHeaders(isProduction: boolean): RequestHandler {
  return helmet({ contentSecurityPolicy: isProduction });
}
