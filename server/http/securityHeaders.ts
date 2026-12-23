import helmet from "helmet";
import type { RequestHandler } from "express";
import { YOUTUBE_EMBED_ORIGIN } from "@shared/constants/pageBlock.const";

/**
 * Sigurnosna zaglavlja. CSP se uključuje samo u produkciji: u razvoju Vite (HMR, React preamble)
 * ubacuje inline skripte koje bi stroga politika blokirala.
 */
export function securityHeaders(isProduction: boolean): RequestHandler {
  return helmet({
    contentSecurityPolicy: isProduction && {
      // Blokovi javnih stranica: YouTube i video s druge adrese.
      directives: { "frame-src": [YOUTUBE_EMBED_ORIGIN], "media-src": ["'self'", "https:"] },
    },
  });
}
