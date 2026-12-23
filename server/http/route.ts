import type { Express, Request, RequestHandler, Response } from "express";
import { notAuthenticated } from "../modules/auth/authErrors";
import { authenticate, type AuthenticatedSession } from "../modules/auth/session.service";
import { readSessionCookie } from "./sessionCookie";

const ROUTE_ACCESS = {
  PUBLIC: "public",
  AUTHENTICATED: "authenticated",
} as const;

type HttpMethod = "get" | "post";
type PublicHandle = (req: Request, res: Response) => Promise<void>;
type AuthenticatedHandle = (req: Request, res: Response, session: AuthenticatedSession) => Promise<void>;

/** Pristup je dio definicije: ruta bez `access` ne prolazi tsc, a provjerava se na jednom mjestu. */
export type RouteDefinition = { method: HttpMethod; path: string } & (
  | { access: typeof ROUTE_ACCESS.PUBLIC; handle: PublicHandle }
  | { access: typeof ROUTE_ACCESS.AUTHENTICATED; handle: AuthenticatedHandle }
);

/** Dostupna bez prijave. */
export function publicRoute(method: HttpMethod, path: string, handle: PublicHandle): RouteDefinition {
  return { access: ROUTE_ACCESS.PUBLIC, method, path, handle };
}

/** Traži važeću sesiju; bez nje 401. */
export function authenticatedRoute(method: HttpMethod, path: string, handle: AuthenticatedHandle): RouteDefinition {
  return { access: ROUTE_ACCESS.AUTHENTICATED, method, path, handle };
}

export async function readSession(req: Request): Promise<AuthenticatedSession | null> {
  const token = readSessionCookie(req);
  return token === undefined ? null : authenticate(token);
}

function toRequestHandler(route: RouteDefinition): RequestHandler {
  switch (route.access) {
    case ROUTE_ACCESS.PUBLIC:
      return (req, res) => route.handle(req, res);
    case ROUTE_ACCESS.AUTHENTICATED:
      return async (req, res) => {
        const session = await readSession(req);
        if (!session) throw notAuthenticated();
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
