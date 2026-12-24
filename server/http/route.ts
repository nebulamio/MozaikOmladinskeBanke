import type { Express, Request, RequestHandler, Response } from "express";
import type { ActionKey } from "@shared/access/catalog";
import { can } from "../modules/access/access.service";
import { forbidden } from "../modules/access/accessErrors";
import { notAuthenticated, profileIncomplete } from "../modules/auth/authErrors";
import { authenticate, type AuthenticatedSession } from "../modules/auth/session.service";
import { readSessionCookie } from "./sessionCookie";

const ROUTE_ACCESS = {
  PUBLIC: "public",
  SESSION: "session",
  AUTHENTICATED: "authenticated",
  ACTION: "action",
} as const;

type HttpMethod = "get" | "post" | "put" | "delete";
type PublicHandle = (req: Request, res: Response) => Promise<void>;
type AuthenticatedHandle = (req: Request, res: Response, session: AuthenticatedSession) => Promise<void>;

/** Pristup je dio definicije: ruta bez `access` ne prolazi tsc, a provjerava se na jednom mjestu. */
export type RouteDefinition = { method: HttpMethod; path: string } & (
  | { access: typeof ROUTE_ACCESS.PUBLIC; handle: PublicHandle }
  | { access: typeof ROUTE_ACCESS.SESSION | typeof ROUTE_ACCESS.AUTHENTICATED; handle: AuthenticatedHandle }
  | { access: typeof ROUTE_ACCESS.ACTION; anyOf: readonly ActionKey[]; handle: AuthenticatedHandle }
);

/** Dostupna bez prijave. */
export function publicRoute(method: HttpMethod, path: string, handle: PublicHandle): RouteDefinition {
  return { access: ROUTE_ACCESS.PUBLIC, method, path, handle };
}

/** Traži samo važeću sesiju, i dok osoba nije dopunila lične podatke: ko je prijavljen i sama dopuna. */
export function sessionRoute(method: HttpMethod, path: string, handle: AuthenticatedHandle): RouteDefinition {
  return { access: ROUTE_ACCESS.SESSION, method, path, handle };
}

/** Traži važeću sesiju i dopunjene lične podatke; za podatke koje svaka prijavljena osoba ima o sebi. */
export function authenticatedRoute(method: HttpMethod, path: string, handle: AuthenticatedHandle): RouteDefinition {
  return { access: ROUTE_ACCESS.AUTHENTICATED, method, path, handle };
}

/** Traži sesiju (inače 401), dopunjene lične podatke i bar jednu od navedenih akcija iz kataloga (inače 403). */
export function actionRoute(
  method: HttpMethod,
  path: string,
  action: ActionKey | readonly ActionKey[],
  handle: AuthenticatedHandle,
): RouteDefinition {
  const anyOf = typeof action === "string" ? [action] : action;
  if (anyOf.length === 0) throw new Error(`Route ${method} ${path} declares no action`);
  return { access: ROUTE_ACCESS.ACTION, method, path, anyOf, handle };
}

/** Za javnu rutu koja prijavljenu osobu prepoznaje, a posjetioca ne odbija; `null` i kad je sesija istekla. */
export async function findSession(req: Request): Promise<AuthenticatedSession | null> {
  const token = readSessionCookie(req);
  return token === undefined ? null : authenticate(token);
}

async function requireSession(req: Request): Promise<AuthenticatedSession> {
  const session = await findSession(req);
  if (!session) throw notAuthenticated();
  return session;
}

/** Dok osoba ne dopuni lične podatke, ostatak aplikacije joj je zatvoren. */
async function requireCompleteProfile(req: Request): Promise<AuthenticatedSession> {
  const session = await requireSession(req);
  if (session.user.mustCompleteProfile) throw profileIncomplete();
  return session;
}

function toRequestHandler(route: RouteDefinition): RequestHandler {
  switch (route.access) {
    case ROUTE_ACCESS.PUBLIC:
      return (req, res) => route.handle(req, res);
    case ROUTE_ACCESS.SESSION:
      return async (req, res) => route.handle(req, res, await requireSession(req));
    case ROUTE_ACCESS.AUTHENTICATED:
      return async (req, res) => route.handle(req, res, await requireCompleteProfile(req));
    case ROUTE_ACCESS.ACTION:
      return async (req, res) => {
        const session = await requireCompleteProfile(req);
        if (!(await can(session.user.id, route.anyOf))) throw forbidden();
        await route.handle(req, res, session);
      };
    default:
      // Ruta bez poznatog pristupa ruši start servera.
      route satisfies never;
      throw new Error("Route has no declared access");
  }
}

export function mountRoutes(app: Express, routes: readonly RouteDefinition[]): void {
  for (const route of routes) app[route.method](route.path, toRequestHandler(route));
}
