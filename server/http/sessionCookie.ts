import { parseCookie } from "cookie";
import type { CookieOptions, Request, Response } from "express";
import { SESSION_ABSOLUTE_TTL_DAYS, SESSION_COOKIE_NAME } from "@shared/constants/session.const";
import { MS_PER_DAY } from "@shared/constants/time.const";
import { env, isProduction } from "../config/env";

const COOKIE_NAME = SESSION_COOKIE_NAME[env.NODE_ENV];

// `__Host-` traži Secure, Path=/ i bez Domain.
const COOKIE_OPTIONS: CookieOptions = { httpOnly: true, secure: isProduction, sameSite: "lax", path: "/" };

export function readSessionCookie(req: Request): string | undefined {
  return parseCookie(req.headers.cookie ?? "")[COOKIE_NAME];
}

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(COOKIE_NAME, token, { ...COOKIE_OPTIONS, maxAge: SESSION_ABSOLUTE_TTL_DAYS * MS_PER_DAY });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(COOKIE_NAME, COOKIE_OPTIONS);
}
