import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { CurrentUser } from "@shared/api/authContract";
import { queryKeys } from "../../api/queryKeys";
import { fetchCurrentUser } from "./auth.api";

/** Prijavljena osoba; `null` kad niko nije prijavljen. Ponovo se čita kad se prozor vrati u fokus. */
export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.auth.currentUser,
    queryFn: fetchCurrentUser,
    staleTime: Infinity,
    refetchOnWindowFocus: "always",
    retry: false,
  });
}

/** Upisuje osobu iz odgovora na prijavu ili potvrdu, a `null` poslije odjave. */
export function useSetCurrentUser() {
  const queryClient = useQueryClient();
  return useCallback(
    async (user: CurrentUser | null) => {
      // Čitanje koje je krenulo prije prijave ili odjave ne smije prepisati novo stanje.
      await queryClient.cancelQueries({ queryKey: queryKeys.auth.currentUser });
      queryClient.setQueryData(queryKeys.auth.currentUser, user);
      // Podaci prethodne osobe ne smiju ostati u memoriji za sljedeću.
      queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== queryKeys.auth.currentUser[0] });
    },
    [queryClient],
  );
}
