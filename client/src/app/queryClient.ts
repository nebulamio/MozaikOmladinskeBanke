import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { ApiError, hasErrorKey } from "../api/apiError";
import { queryKeys } from "../api/queryKeys";

const MAX_NETWORK_RETRIES = 2;

/**
 * Istekla sesija vraća osobu na prijavu, a oduzeto pravo ponovo učitava spisak prava.
 * Kad stavke više nema, osvježavaju se samo liste: osvježavanje njenih detalja bi istu grešku ponavljalo bez kraja.
 */
function handleError(error: unknown): void {
  if (hasErrorKey(error, ErrorKey.AUTH.NOT_AUTHENTICATED)) {
    queryClient.setQueryData(queryKeys.auth.currentUser, null);
  } else if (hasErrorKey(error, ErrorKey.ACCESS.FORBIDDEN)) {
    void queryClient.invalidateQueries({ queryKey: queryKeys.access.mine });
  } else if (hasErrorKey(error, ErrorKey.PACKAGE.NOT_FOUND)) {
    void queryClient.invalidateQueries({ queryKey: queryKeys.packages.lists });
  } else if (hasErrorKey(error, ErrorKey.USER.NOT_FOUND)) {
    void queryClient.invalidateQueries({ queryKey: queryKeys.users.lists });
    void queryClient.invalidateQueries({ queryKey: queryKeys.userAccess.lists });
  } else if (hasErrorKey(error, ErrorKey.BANK.NOT_FOUND)) {
    void queryClient.invalidateQueries({ queryKey: queryKeys.banks.lists });
  }
}

export const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleError }),
  mutationCache: new MutationCache({ onError: handleError }),
  defaultOptions: {
    // Zadano ponašanje bez mreže zadrži zahtjev na čekanju; ovako odmah padne i osoba dobije poruku.
    queries: {
      networkMode: "always",
      // Odgovor servera se ne mijenja ponavljanjem; ponavlja se samo prekid veze.
      retry: (failureCount, error) => !(error instanceof ApiError) && failureCount < MAX_NETWORK_RETRIES,
    },
    mutations: { networkMode: "always" },
  },
});
