import helmet from "helmet";
import type { RequestHandler } from "express";
import { YOUTUBE_EMBED_ORIGIN } from "@shared/constants/pageBlock.const";
import { TAG_MANAGER_ORIGIN } from "@shared/constants/tagManager.const";

const FACEBOOK_ORIGIN = "https://www.facebook.com";

/**
 * Adrese alata koje učitava Tag Manager (Google Analytics, Meta piksel, Clarity), kao u starom sistemu.
 * Bez `unsafe-inline` i `unsafe-eval`: oznake u njemu ih ne traže. Novi alat traži i svoju adresu ovdje.
 */
const TAG_MANAGER_DIRECTIVES = {
  "script-src": ["'self'", "https://*.googletagmanager.com", "https://connect.facebook.net", "https://*.clarity.ms"],
  "connect-src": [
    "'self'",
    "https://*.google-analytics.com",
    "https://*.analytics.google.com",
    "https://*.googletagmanager.com",
    "https://www.google.com",
    "https://google.com",
    FACEBOOK_ORIGIN,
    "https://*.clarity.ms",
    "https://*.bing.com",
  ],
  // Google mjeri i preko slika s domena po državama (npr. google.ba).
  "img-src": ["'self'", "data:", "https:"],
  "form-action": ["'self'", FACEBOOK_ORIGIN],
  "frame-src": [YOUTUBE_EMBED_ORIGIN, FACEBOOK_ORIGIN, TAG_MANAGER_ORIGIN],
};

/**
 * Sigurnosna zaglavlja. CSP se uključuje samo u produkciji: u razvoju Vite (HMR, React preamble)
 * ubacuje inline skripte koje bi stroga politika blokirala.
 */
export function securityHeaders(options: { isProduction: boolean; hasTagManager: boolean }): RequestHandler {
  return helmet({
    contentSecurityPolicy: options.isProduction && {
      directives: {
        // Blokovi javnih stranica: YouTube i video s druge adrese.
        "frame-src": [YOUTUBE_EMBED_ORIGIN],
        "media-src": ["'self'", "https:"],
        ...(options.hasTagManager && TAG_MANAGER_DIRECTIVES),
      },
    },
  });
}
