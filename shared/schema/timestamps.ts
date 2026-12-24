import { timestamp } from "drizzle-orm/pg-core";

/** Sva vremena su `timestamptz`; JS strana dobija `Date`. */
export function timestamptz(name: string) {
  return timestamp(name, { withTimezone: true, mode: "date" });
}

export function createdAt() {
  return timestamptz("created_at").notNull().defaultNow();
}
