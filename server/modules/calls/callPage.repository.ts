import { and, eq, sql } from "drizzle-orm";
import { callPages } from "@shared/schema/index";
import type { CallPageContent } from "@shared/validation/callPage.schema";
import type { DbExecutor } from "../../db/client";

export async function findCallPage(executor: DbExecutor, callId: number) {
  const [row] = await executor
    .select({ content: callPages.content, version: callPages.version })
    .from(callPages)
    .where(eq(callPages.callId, callId));
  return row;
}

/** Vraća `false` ako je stranicu u međuvremenu sačuvao neko drugi. */
export async function insertCallPage(
  executor: DbExecutor,
  callId: number,
  content: CallPageContent,
  actorId: number,
): Promise<boolean> {
  const rows = await executor
    .insert(callPages)
    .values({ callId, content, createdBy: actorId, updatedBy: actorId })
    .onConflictDoNothing({ target: callPages.callId })
    .returning({ version: callPages.version });
  return rows.length > 0;
}

/** Vraća `false` ako `version` više nije zadnja. */
export async function updateCallPage(
  executor: DbExecutor,
  callId: number,
  content: CallPageContent,
  version: number,
  actorId: number,
): Promise<boolean> {
  const rows = await executor
    .update(callPages)
    .set({ content, version: sql`${callPages.version} + 1`, updatedBy: actorId })
    .where(and(eq(callPages.callId, callId), eq(callPages.version, version)))
    .returning({ version: callPages.version });
  return rows.length > 0;
}
