import { eq, or, sql } from "drizzle-orm";
import { securityEvents } from "@shared/schema/index";
import type { SecurityEventType } from "@shared/constants/securityEvent.const";
import { db, type Transaction } from "../db/client";
import type { RequestContext } from "../lib/requestContext";

export async function insertSecurityEvent(entry: {
  type: SecurityEventType;
  userId?: number;
  metadata: Record<string, unknown>;
  context: RequestContext;
}): Promise<void> {
  const { context, ...event } = entry;
  await db.insert(securityEvents).values({ ...event, ...context });
}

/**
 * Poslije brisanja računa: događaji ostaju, ali bez adrese, uređaja i emaila iz podataka događaja.
 * Traži se i po emailu, jer događaj ne mora biti vezan za račun. Tabela se čisti po roku, pa je pregled bez indeksa kratak.
 */
export async function anonymiseUserSecurityEvents(tx: Transaction, userId: number, email: string): Promise<void> {
  await tx
    .update(securityEvents)
    .set({ ip: null, userAgent: null, metadata: null })
    .where(or(eq(securityEvents.userId, userId), sql`${securityEvents.metadata}->>'email' = ${email}`));
}
