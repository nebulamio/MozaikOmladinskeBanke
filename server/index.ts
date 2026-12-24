import type { Server } from "node:http";
import { env, isProduction } from "./config/env";
import { assertDatabaseConnection, closeDatabase } from "./db/client";
import { createApp, type ClientAttacher } from "./http/app";
import { attachStaticClient } from "./http/client-static";
import { startCleanupJob } from "./jobs/cleanup";
import { waitForBackgroundTasks } from "./lib/background";
import { ensureAccessCatalog } from "./modules/access/access.service";
import { ensureNotificationTemplates } from "./notifications/syncTemplates";

const SHUTDOWN_SIGNALS = ["SIGTERM", "SIGINT"] as const;
/** Koliko se čeka da se završe započeti zahtjevi prije prisilnog gašenja. */
const SHUTDOWN_TIMEOUT_MS = 10_000;

async function resolveClientAttacher(): Promise<ClientAttacher> {
  if (isProduction) return attachStaticClient;
  // Vite se učitava samo u razvoju; produkcija ga nema.
  const { attachDevClient } = await import("./http/client-dev");
  return attachDevClient;
}

async function start(): Promise<void> {
  await assertDatabaseConnection();
  await ensureAccessCatalog();
  await ensureNotificationTemplates();

  const app = await createApp({ isProduction, attachClient: await resolveClientAttacher() });

  // Express 5 isti callback zove i kad slušanje ne uspije (npr. zauzet port).
  const server = app.listen(env.PORT, env.HOST, (error) => {
    if (error) return failStart(error);
    console.log(`Server listening on ${env.HOST}:${env.PORT} (${env.NODE_ENV})`);
  });

  const stopCleanupJob = startCleanupJob();

  for (const signal of SHUTDOWN_SIGNALS) {
    process.once(signal, () => {
      stopCleanupJob();
      shutdown(server, signal).catch((error: unknown) => {
        console.error("Shutdown failed:", error);
        process.exit(1);
      });
    });
  }
}

/** Završava započete zahtjeve i poslove u pozadini, pa zatvara bazu. */
async function shutdown(server: Server, signal: string): Promise<void> {
  console.log(`${signal} received, shutting down`);
  setTimeout(() => {
    console.error("Shutdown timed out, forcing exit");
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS).unref();
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await waitForBackgroundTasks();
  await closeDatabase();
  process.exit(0);
}

function failStart(error: unknown): never {
  console.error("Server failed to start:", error);
  process.exit(1);
}

start().catch(failStart);
