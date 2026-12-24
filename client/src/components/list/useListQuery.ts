import { useState } from "react";

/** Stranica i filteri jedne liste; promjena filtera uvijek vraća na prvu stranicu. `initial` su filteri s kojima se lista otvara. */
export function useListQuery<TFilters extends object>(initial: Partial<TFilters> = {}) {
  const [filters, setAllFilters] = useState<Partial<TFilters>>(initial);
  const [page, setPage] = useState(1);

  function setFilters(changed: Partial<TFilters>): void {
    setAllFilters((current) => ({ ...current, ...changed }));
    setPage(1);
  }

  return { query: { ...filters, page }, filters, setFilters, setPage };
}
