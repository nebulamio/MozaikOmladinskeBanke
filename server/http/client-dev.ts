import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Express } from "express";
import { CLIENT_FALLBACK_PATH, isClientRoute } from "./clientFallback";
import { sendClientPage } from "./clientPage";

const PROJECT_ROOT = path.resolve(import.meta.dirname, "..", "..");
const INDEX_HTML = path.join(PROJECT_ROOT, "client", "index.html");
const VITE_CONFIG = path.join(PROJECT_ROOT, "vite.config.ts");

/** Razvoj: Vite u middleware načinu (HMR), isti port kao API. */
export async function attachDevClient(app: Express): Promise<void> {
  const { createServer } = await import("vite");
  const vite = await createServer({
    configFile: VITE_CONFIG,
    server: { middlewareMode: true },
    appType: "custom",
  });

  app.use(vite.middlewares);
  app.get(CLIENT_FALLBACK_PATH, async (req, res, next) => {
    if (!isClientRoute(req)) return next();
    try {
      const template = await readFile(INDEX_HTML, "utf-8");
      const html = await vite.transformIndexHtml(req.originalUrl, template);
      await sendClientPage(res, html, req.path);
    } catch (error) {
      if (error instanceof Error) vite.ssrFixStacktrace(error);
      next(error);
    }
  });
}
