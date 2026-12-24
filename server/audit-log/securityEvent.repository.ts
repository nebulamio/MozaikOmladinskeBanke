import { eq, or, sql } from "drizzle-orm";
import { securityEvents } from "@shared/schema/index";
import type { SecurityEventMetadata, SecurityEventType } from "@shared/constants/securityEvent.const";
import type { DbExecutor, Transaction } from "../db/client";
import type { RequestContext } from "../lib/requestContext";

export async function insertSecurityEvent(
  executor: DbExecutor,
  entry: { type: SecurityEventType; userId?: number; metadata: SecurityEventMetadata; context: RequestContext },
): Promise<void> {
  const { type, userId, context } = entry;
  const { countryCode, domain, ...metadata } = entry.metadata;
  await executor.insert(securityEvents).values({ type, userId, countryCode, domain, metadata, ...context });
}

/**
 * Poslije brisanja računa: događaji ostaju, ali bez adrese, uređaja i podataka događaja.
 * Traži se i po emailu, jer događaj ne mora biti vezan za račun. Tabela se čisti po roku, pa je pregled bez indeksa kratak.
 */
export async function anonymiseUserSecurityEvents(tx: Transaction, userId: number, email: string): Promise<void> {
  await tx
    .update(securityEvents)
    .set({ ip: null, userAgent: null, countryCode: null, domain: null, metadata: null })
    .where(or(eq(securityEvents.userId, userId), sql`${securityEvents.metadata}->>'email' = ${email}`));
}
