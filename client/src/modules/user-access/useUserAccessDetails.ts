import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../../api/queryKeys";
import { fetchUserAccess } from "./userAccess.api";

/**
 * Pristup za otvoren dijalog: svako otvaranje čita stanje sa servera, a dok je dijalog otvoren
 * ponovno čitanje ne smije pregaziti započet izbor.
 */
export function useUserAccessDetails(userId: number) {
  return useQuery({
    queryKey: queryKeys.userAccess.details(userId),
    queryFn: () => fetchUserAccess(userId),
    gcTime: 0,
    staleTime: Infinity,
  });
}
