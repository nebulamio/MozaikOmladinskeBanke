import { sql, type SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { foldedText } from "@shared/schema/sqlConstraint";

const containsPattern = (text: string) => `%${text.replace(/[\\%_]/g, "\\$&")}%`;

/** Pretraga „sadrži“ bez razlike velikih i malih slova; `%`, `_` i `\` iz unosa su obični znakovi. */
export function containsText(target: AnyPgColumn | SQL, text: string): SQL {
  return sql`${target} ILIKE ${containsPattern(text)}`;
}

/** Kao `containsText`, ali „capljina“ nalazi i „Čapljina“. */
export function containsFoldedText(target: AnyPgColumn | SQL, text: string): SQL {
  return sql`${foldedText(target)} LIKE ${foldedText(sql`${containsPattern(text)}`)}`;
}
