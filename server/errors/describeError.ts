import { DrizzleQueryError } from "drizzle-orm/errors";

/**
 * Tekst greške za log. Drizzle u poruku upiše parametre upita (email, heš lozinke),
 * pa se za greške upita loguje samo SQL i greška baze.
 */
export function describeError(error: unknown): string {
  if (error instanceof DrizzleQueryError) {
    return `Database query failed: ${error.query}\n${describeError(error.cause)}`;
  }
  if (error instanceof Error) return error.stack ?? error.message;
  return String(error);
}
