import { sql, type SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";

/** Pretraga „sadrži“ bez razlike velikih i malih slova; `%`, `_` i `\` iz unosa su obični znakovi. */
export function containsText(target: AnyPgColumn | SQL, text: string): SQL {
  return sql`${target} ILIKE ${`%${text.replace(/[\\%_]/g, "\\$&")}%`}`;
}
