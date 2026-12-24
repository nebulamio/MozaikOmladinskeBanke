import { readFile } from "node:fs/promises";
import path from "node:path";
import express, { type Express } from "express";
import { DAYS_PER_YEAR, MS_PER_SECOND, SECONDS_PER_DAY } from "@shared/constants/time.const";
import { CLIENT_FALLBACK_PATH, isClientRoute } from "./clientFallback";
import { sendClientPage } from "./clientPage";

// Build stavlja server u dist/index.js, šablon stranice u dist/index.html, a ostale fajlove klijenta u dist/public.
const PUBLIC_DIR = path.resolve(import.meta.dirname, "public");
const TEMPLATE = path.resolve(import.meta.dirname, "index.html");

// Vite u ovaj folder stavlja fajlove s otiskom sadržaja u imenu: izmijenjen fajl dobija novo ime, pa stari smije ostati u browseru.
const HASHED_ASSETS_PATH = "/assets";
const HASHED_ASSETS_MAX_AGE_MS = DAYS_PER_YEAR * SECONDS_PER_DAY * MS_PER_SECOND;

/** Produkcija: gotov build klijenta. */
export async function attachStaticClient(app: Express): Promise<void> {
  const template = await readFile(TEMPLATE, "utf-8");
  app.use(
    HASHED_ASSETS_PATH,
    express.static(path.join(PUBLIC_DIR, HASHED_ASSETS_PATH), { immutable: true, maxAge: HASHED_ASSETS_MAX_AGE_MS }),
  );
  app.use(express.static(PUBLIC_DIR));
  app.get(CLIENT_FALLBACK_PATH, async (req, res, next) => {
    if (!isClientRoute(req)) return next();
    await sendClientPage(res, template, req.path);
  });
}
