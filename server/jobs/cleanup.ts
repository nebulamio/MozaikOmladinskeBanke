import { getTableName } from "drizzle-orm";
import { db } from "../db/client";
import { runInBackground } from "../lib/background";
import { failInterruptedEmails } from "../notifications/notifications.repository";
import { CLEANUP_TARGETS, deleteExpiredBatch } from "./cleanup.repository";

const CLEANUP_INTERVAL_MS = 60 * 60 * 1000;
const CLEANUP_BATCH_SIZE = 1000;
/** Slanje traje najviše nekoliko sekundi; poslije ovoga je sigurno prekinuto. */
const INTERRUPTED_EMAIL_MINUTES = 10;
const INTERRUPTED_EMAIL_ERROR = "Outcome unknown: the server stopped before recording it";

async function runCleanup(): Promise<void> {
  for (const target of CLEANUP_TARGETS) {
    let total = 0;
    let deleted: number;
    do {
      deleted = await deleteExpiredBatch(target, CLEANUP_BATCH_SIZE);
      total += deleted;
    } while (deleted === CLEANUP_BATCH_SIZE);
    if (total > 0) console.log(`Cleanup: ${total} rows deleted from ${getTableName(target.table)}`);
  }
}

async function closeInterruptedEmails(): Promise<void> {
  const interrupted = await failInterruptedEmails(db, INTERRUPTED_EMAIL_MINUTES, INTERRUPTED_EMAIL_ERROR);
  if (interrupted > 0) console.log(`Cleanup: ${interrupted} interrupted emails marked as failed`);
}

/** Pokreće čišćenje odmah i zatim svaki sat; vraća funkciju za zaustavljanje. */
export function startCleanupJob(): () => void {
  const run = () => {
    runInBackground("cleanup", runCleanup);
    runInBackground("interrupted emails", closeInterruptedEmails);
  };
  run();
  const timer = setInterval(run, CLEANUP_INTERVAL_MS);
  return () => clearInterval(timer);
}
