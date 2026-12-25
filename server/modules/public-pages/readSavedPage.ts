import type { z } from "zod";

/** Čita sačuvan sadržaj stranice; `null` = sačuvan je prije izmjene sheme i više joj ne odgovara. `owner` je u zapisu servera. */
export function readSavedPage<TContent>(schema: z.ZodType<TContent>, owner: string, saved: unknown): TContent | null {
  const parsed = schema.safeParse(saved);
  if (parsed.success) return parsed.data;
  const places = parsed.error.issues.map(({ path }) => path.join(".")).join(", ");
  console.error(`Saved page of ${owner} does not match its schema: ${places}`);
  return null;
}
