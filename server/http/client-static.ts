import { readFile } from "node:fs/promises";
import path from "node:path";
import express, { type Express } from "express";
import { CLIENT_FALLBACK_PATH, isClientRoute } from "./clientFallback";
import { sendClientPage } from "./clientPage";

// Build stavlja server u dist/index.js, šablon stranice u dist/index.html, a ostale fajlove klijenta u dist/public.
const PUBLIC_DIR = path.resolve(import.meta.dirname, "public");
const TEMPLATE = path.resolve(import.meta.dirname, "index.html");

/** Produkcija: gotov build klijenta. */
export async function attachStaticClient(app: Express): Promise<void> {
  const template = await readFile(TEMPLATE, "utf-8");
  app.use(express.static(PUBLIC_DIR));
  app.get(CLIENT_FALLBACK_PATH, async (req, res, next) => {
    if (!isClientRoute(req)) return next();
    await sendClientPage(res, template, req.path);
  });
}
