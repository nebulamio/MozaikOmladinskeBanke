/** Postgres prima najviše 65.535 parametara po upitu, pa veliki upis ide u dijelovima. */
const ROWS_PER_INSERT = 1000;

export function inChunks<T>(rows: readonly T[]): T[][] {
  const count = Math.ceil(rows.length / ROWS_PER_INSERT);
  return Array.from({ length: count }, (_, index) => rows.slice(index * ROWS_PER_INSERT, (index + 1) * ROWS_PER_INSERT));
}
