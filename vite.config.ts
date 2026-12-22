import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { APP_NAME } from "./shared/constants/app.const.ts";

// Naziv aplikacije u index.html dolazi iz iste konstante kao u kodu.
const appNameInHtml: Plugin = {
  name: "app-name-in-html",
  transformIndexHtml: {
    order: "pre",
    handler: (html) => html.replaceAll("%APP_NAME%", APP_NAME),
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss(), appNameInHtml],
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
