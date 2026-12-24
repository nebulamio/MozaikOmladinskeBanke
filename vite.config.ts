import { rename } from "node:fs/promises";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { DEFAULT_LOCALE } from "./shared/constants/locale.const.ts";

// Jezik u index.html dolazi iz iste konstante kao u kodu; naslov i ostale oznake upisuje server (server/http/clientPage.ts).
const constantsInHtml: Plugin = {
  name: "constants-in-html",
  transformIndexHtml: {
    order: "pre",
    handler: (html) => html.replaceAll("%DEFAULT_LOCALE%", DEFAULT_LOCALE),
  },
};

const DIST_DIR = path.resolve(import.meta.dirname, "dist");
const PUBLIC_DIR = path.join(DIST_DIR, "public");

// Sirov index.html nema oznake stranice, pa ne smije ostati među fajlovima koje server šalje direktno.
const templateOutsidePublic: Plugin = {
  name: "template-outside-public",
  apply: "build",
  closeBundle: () => rename(path.join(PUBLIC_DIR, "index.html"), path.join(DIST_DIR, "index.html")),
};

export default defineConfig({
  plugins: [react(), tailwindcss(), constantsInHtml, templateOutsidePublic],
  resolve: {
    alias: {
      "@shared": path.resolve(import.meta.dirname, "shared"),
    },
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: PUBLIC_DIR,
    emptyOutDir: true,
  },
});
