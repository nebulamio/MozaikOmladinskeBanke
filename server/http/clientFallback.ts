import path from "node:path";
import type { Request } from "express";

/** Ruta za index.html klijenta (rute na klijentu). Registruje se s GET, pa važi samo za GET i HEAD. */
export const CLIENT_FALLBACK_PATH = "/{*clientPath}";

/** Putanja s ekstenzijom je fajl (npr. stari asset poslije deploya): dobija 404, ne index.html. */
export function isClientRoute(req: Request): boolean {
  return path.extname(req.path) === "";
}
