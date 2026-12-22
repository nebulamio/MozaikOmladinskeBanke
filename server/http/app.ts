import express, { type Express } from "express";
import { API_PREFIX } from "@shared/constants/apiRoutes.const";
import { apiNotFound, errorHandler } from "./errorHandler";
import { securityHeaders } from "./securityHeaders";

export type ClientAttacher = (app: Express) => void | Promise<void>;

/**
 * Redoslijed je ugovor: zaglavlja → API rute → API 404 → klijent → handler grešaka.
 * API rute modula se montiraju pod API_PREFIX prije `apiNotFound`.
 */
export async function createApp(options: {
  isProduction: boolean;
  attachClient: ClientAttacher;
}): Promise<Express> {
  const app = express();
  app.disable("x-powered-by");
  app.use(securityHeaders(options.isProduction));

  app.use(API_PREFIX, apiNotFound);

  await options.attachClient(app);

  app.use(errorHandler);
  return app;
}
