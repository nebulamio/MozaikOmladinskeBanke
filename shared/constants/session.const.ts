import { NODE_ENVS, type NodeEnv } from "./environment.const";

/** Sesija na serveru; obrazloženje u docs/plan/02-korak-2-racun.md, dio 1. */
export const SESSION_TOKEN_BYTES = 32;
export const SESSION_ABSOLUTE_TTL_DAYS = 30;
export const SESSION_IDLE_TTL_DAYS = 7;
/** `last_seen_at` se ne upisuje na svaki zahtjev, nego najviše jednom u ovom razmaku. */
export const SESSION_TOUCH_INTERVAL_MINUTES = 5;
export const MAX_SESSIONS_PER_USER = 10;

/** `__Host-` traži HTTPS, a lokalni razvoj ga nema. */
export const SESSION_COOKIE_NAME = {
  [NODE_ENVS.PRODUCTION]: "__Host-mob_session",
  [NODE_ENVS.DEVELOPMENT]: "mob_session",
} as const satisfies Record<NodeEnv, string>;

/** Naš API klijent šalje ovo zaglavlje na svaki zahtjev koji mijenja podatke (zaštita od CSRF-a). */
export const CSRF_HEADER = { name: "X-Requested-With", value: "mob" } as const;
