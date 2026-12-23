import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { APP_NAME } from "./shared/constants/app.const.ts";
import { DEFAULT_LOCALE } from "./shared/constants/locale.const.ts";

// Naziv aplikacije i jezik u index.html dolaze iz istih konstanti kao u kodu.
const constantsInHtml: Plugin = {
  name: "constants-in-html",
  transformIndexHtml: {
    order: "pre",
    handler: (html) => html.replaceAll("%APP_NAME%", APP_NAME).replaceAll("%DEFAULT_LOCALE%", DEFAULT_LOCALE),
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss(), constantsInHtml],
  resolve: {
    alias: {
      "@shared": path.resolve(import.meta.dirname, "shared"),
    },
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist", "public"),
    emptyOutDir: true,
  },
});
