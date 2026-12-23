import { and, eq, gt, lte, sql } from "drizzle-orm";
import { rateLimitHits } from "@shared/schema/index";
import { db } from "../db/client";
import { minutesInterval } from "../db/interval";

/** Jedan upit: i istovremeni zahtjevi dobiju različit broj. Kad prozor prođe, brojanje kreće ispočetka. */
export async function incrementHits(key: string, windowMinutes: number): Promise<number> {
  const resetAt = sql`now() + ${minutesInterval(windowMinutes)}`;
  const isWindowOver = sql`${rateLimitHits.resetAt} <= now()`;
  const [row] = await db
    .insert(rateLimitHits)
    .values({ key, hits: 1, resetAt })
    .onConflictDoUpdate({
      target: rateLimitHits.key,
      set: {
        hits: sql`CASE WHEN ${isWindowOver} THEN 1 ELSE ${rateLimitHits.hits} + 1 END`,
        resetAt: sql`CASE WHEN ${isWindowOver} THEN ${resetAt} ELSE ${rateLimitHits.resetAt} END`,
      },
    })
    .returning({ hits: rateLimitHits.hits });
  if (!row) throw new Error("Rate limit upsert returned no row");
  return row.hits;
}

/** Vraća jedan pokušaj. Red s jednim pokušajem se briše, jer brojač mora biti veći od nule. */
export async function decrementHits(key: string): Promise<void> {
  const [updated] = await db
    .update(rateLimitHits)
    .set({ hits: sql`${rateLimitHits.hits} - 1` })
    .where(and(eq(rateLimitHits.key, key), gt(rateLimitHits.hits, 1)))
    .returning({ key: rateLimitHits.key });
  if (updated) return;
  await db.delete(rateLimitHits).where(and(eq(rateLimitHits.key, key), lte(rateLimitHits.hits, 1)));
}
