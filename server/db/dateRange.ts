import { and, sql, type SQL } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import { APP_TIME_ZONE } from "@shared/constants/timeZone.const";

/** Trenutak u kojem u zoni aplikacije počinje dan `date` pomjeren za `addDays`. */
export function startOfDay(date: string, addDays = 0): SQL {
  return sql`((${date}::date + ${addDays}::integer)::timestamp AT TIME ZONE ${APP_TIME_ZONE})`;
}

/** Filter od–do; oba dana su uključena, a izostavljen kraj ne ograničava. */
export function isWithinDays(column: PgColumn | SQL, from: string | undefined, to: string | undefined): SQL | undefined {
  return and(
    from ? sql`${column} >= ${startOfDay(from)}` : undefined,
    to ? sql`${column} < ${startOfDay(to, 1)}` : undefined,
  );
}
