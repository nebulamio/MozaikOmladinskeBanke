import { DrizzleQueryError } from "drizzle-orm/errors";
import pg from "pg";

const UNIQUE_VIOLATION = "23505";

/** Kršenje tačno određenog unique indeksa; servis ga prevodi u ErrorKey. */
export function isUniqueViolation(error: unknown, constraint: string): boolean {
  const cause = error instanceof DrizzleQueryError ? error.cause : error;
  return cause instanceof pg.DatabaseError && cause.code === UNIQUE_VIOLATION && cause.constraint === constraint;
}
