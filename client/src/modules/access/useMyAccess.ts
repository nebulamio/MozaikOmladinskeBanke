import { useQuery } from "@tanstack/react-query";
import type { ActionKey } from "@shared/access/catalog";
import { queryKeys } from "../../api/queryKeys";
import { useCurrentUser } from "../auth/useCurrentUser";
import { fetchMyAccess } from "./access.api";

/**
 * Spisak prava prijavljene osobe; ponovo se čita na povratak u prozor i poslije odbijene radnje (403).
 * Dok osoba ne dopuni lične podatke, server ga ne daje, pa se i ne traži.
 */
export function useMyAccess() {
  const { data: user } = useCurrentUser();
  return useQuery({
    queryKey: queryKeys.access.mine,
    queryFn: fetchMyAccess,
    enabled: Boolean(user) && !user?.mustCompleteProfile,
    staleTime: Infinity,
    refetchOnWindowFocus: "always",
  });
}

/** Samo za prikaz dugmadi; svaku radnju ponovo provjerava server. */
export function useCan(action: ActionKey): boolean {
  const { data: access } = useMyAccess();
  return access?.actions.includes(action) ?? false;
}
