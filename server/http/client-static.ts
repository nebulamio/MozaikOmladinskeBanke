import path from "node:path";
import express, { type Express } from "express";
import { CLIENT_FALLBACK_PATH, isClientRoute } from "./clientFallback";

// Build stavlja server u dist/index.js, a klijent u dist/public.
const PUBLIC_DIR = path.resolve(import.meta.dirname, "public");
const INDEX_HTML = "index.html";

/** Produkcija: gotov build klijenta. */
export function attachStaticClient(app: Express): void {
  app.use(express.static(PUBLIC_DIR));
  app.get(CLIENT_FALLBACK_PATH, (req, res, next) => {
    if (!isClientRoute(req)) return next();
    // S `root` se pravilo o skrivenim folderima ne odnosi na putanju instalacije.
    res.sendFile(INDEX_HTML, { root: PUBLIC_DIR });
  });
}
