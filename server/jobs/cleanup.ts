import { getTableName } from "drizzle-orm";
import { runInBackground } from "../lib/background";
import { CLEANUP_TARGETS, deleteExpiredBatch } from "./cleanup.repository";

const CLEANUP_INTERVAL_MS = 60 * 60 * 1000;
const CLEANUP_BATCH_SIZE = 1000;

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

/** Pokreće čišćenje odmah i zatim svaki sat; vraća funkciju za zaustavljanje. */
export function startCleanupJob(): () => void {
  const run = () => runInBackground("cleanup", runCleanup);
  run();
  const timer = setInterval(run, CLEANUP_INTERVAL_MS);
  return () => clearInterval(timer);
}
