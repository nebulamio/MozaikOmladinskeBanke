import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import pg from "pg";
import * as schema from "@shared/schema/index";
import { env } from "../config/env";

/** Bez rokova bi jedan zaključan red zauzeo sve konekcije, pa bi stao cijeli server. */
const DATABASE_TIMEOUTS_MS = {
  connectionTimeoutMillis: 5_000,
  lock_timeout: 3_000,
  statement_timeout: 15_000,
  idle_in_transaction_session_timeout: 15_000,
} as const;

const pool = new pg.Pool({ connectionString: env.DATABASE_URL, ...DATABASE_TIMEOUTS_MS });
// Bez ovoga prekid neaktivne konekcije (npr. restart Postgresa) ruši proces.
pool.on("error", (error) => console.error("Idle database connection error:", error.message));

export const db = drizzle(pool, { schema });

/** Za funkcije sa zaključavanjem: bez transakcije bi se red otključao odmah poslije upita. */
export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
/** Repozitoriji rade i u transakciji i bez nje. */
export type DbExecutor = typeof db | Transaction;

/** Server ne starta ako baza nije dostupna. */
export async function assertDatabaseConnection(): Promise<void> {
  await db.execute(sql`select 1`);
}

export async function closeDatabase(): Promise<void> {
  await pool.end();
}
