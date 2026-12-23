import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../../api/queryKeys";
import { fetchBank } from "./banks.api";

/**
 * Banka za otvoren dijalog: svako otvaranje čita stanje sa servera, a dok je dijalog otvoren
 * ponovno čitanje ne smije pregaziti započet unos.
 */
export function useBankDetails(id: number) {
  return useQuery({
    queryKey: queryKeys.banks.details(id),
    queryFn: () => fetchBank(id),
    gcTime: 0,
    staleTime: Infinity,
  });
}
