import { sql, type SQL } from "drizzle-orm";

// Rokovi se računaju satom baze, pa sve instance servera vide isto vrijeme.
export function minutesInterval(minutes: number): SQL {
  return sql`make_interval(mins => ${minutes})`;
}

export function daysInterval(days: number): SQL {
  return sql`make_interval(days => ${days})`;
}

export function hoursInterval(hours: number): SQL {
  return sql`make_interval(hours => ${hours})`;
}
