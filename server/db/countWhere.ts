import { sql, type SQL } from "drizzle-orm";

/** Broj redova koji ispunjavaju uslov, da jedan upit vrati više brojeva. */
export const countWhere = (condition: SQL | undefined) => sql`count(*) FILTER (WHERE ${condition})`.mapWith(Number);
