import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../../api/queryKeys";
import { fetchPackage } from "./packages.api";

/**
 * Paket za otvoren dijalog: svako otvaranje čita stanje sa servera, a dok je dijalog otvoren
 * ponovno čitanje ne smije pregaziti započet unos.
 */
export function usePackageDetails(id: number) {
  return useQuery({
    queryKey: queryKeys.packages.details(id),
    queryFn: () => fetchPackage(id),
    gcTime: 0,
    staleTime: Infinity,
  });
}
