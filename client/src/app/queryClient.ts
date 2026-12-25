import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { ApiError, hasErrorKey } from "../api/apiError";
import { queryKeys } from "../api/queryKeys";

const MAX_NETWORK_RETRIES = 2;

/** Lista banaka na ekranu više nije tačna: banke ili godine nema, ili je godinu dodala druga osoba. */
const STALE_BANK_LIST_ERRORS = [ErrorKey.BANK.NOT_FOUND, ErrorKey.BANK.YEAR_NOT_FOUND, ErrorKey.BANK.YEAR_NOT_NEXT];

/** Tim je u međuvremenu promijenila druga osoba. Ove greške vraćaju samo izmjene, pa čitanje ne može ući u krug. */
const STALE_TEAM_ERRORS = [
  ErrorKey.BANK_TEAM.ALREADY_MEMBER,
  ErrorKey.BANK_TEAM.MEMBER_NOT_FOUND,
  ErrorKey.BANK_TEAM.ROLE_CONFLICT,
  ErrorKey.BANK_TEAM.ONE_BANK_ROLE,
  ErrorKey.BANK_TEAM.PERSON_NOT_ACTIVE,
];

/** Kviz je u međuvremenu promijenila druga osoba. Ove greške vraćaju samo izmjene, pa čitanje ne može ući u krug. */
const STALE_QUIZ_ERRORS = [ErrorKey.QUIZ.VERSION_CONFLICT, ErrorKey.QUIZ.STATUS_NOT_ALLOWED];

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
    void queryClient.invalidateQueries({ queryKey: queryKeys.userBanks.lists });
    void queryClient.invalidateQueries({ queryKey: queryKeys.bankTeam.peopleLists });
    void queryClient.invalidateQueries({ queryKey: queryKeys.bankTeam.candidates });
  } else if (STALE_BANK_LIST_ERRORS.some((key) => hasErrorKey(error, key))) {
    void queryClient.invalidateQueries({ queryKey: queryKeys.banks.lists });
  } else if (STALE_TEAM_ERRORS.some((key) => hasErrorKey(error, key))) {
    void queryClient.invalidateQueries({ queryKey: queryKeys.bankTeam.all });
  } else if (hasErrorKey(error, ErrorKey.CALL.NOT_FOUND)) {
    void queryClient.invalidateQueries({ queryKey: queryKeys.calls.lists });
  } else if (hasErrorKey(error, ErrorKey.CALL.BANK_NOT_ELIGIBLE)) {
    // Ponuda banaka u formi je zastarjela; nova iz izbora sama izbaci banku koja se više ne nudi.
    void queryClient.invalidateQueries({ queryKey: queryKeys.calls.allBankOptions });
  } else if (hasErrorKey(error, ErrorKey.ARTICLE.NOT_FOUND)) {
    void queryClient.invalidateQueries({ queryKey: queryKeys.articles.lists });
  } else if (hasErrorKey(error, ErrorKey.ARTICLE.CATEGORY_UNAVAILABLE)) {
    void queryClient.invalidateQueries({ queryKey: queryKeys.articles.categoryOptions });
  } else if (hasErrorKey(error, ErrorKey.ARTICLE_CATEGORY.NOT_FOUND)) {
    void queryClient.invalidateQueries({ queryKey: queryKeys.articles.categoryLists });
  } else if (hasErrorKey(error, ErrorKey.QUIZ.NOT_FOUND)) {
    void queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.lists });
  } else if (STALE_QUIZ_ERRORS.some((key) => hasErrorKey(error, key))) {
    void queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.lists });
    // Zatvoren pregled se briše, da se sljedeći put ne otvori sa starim podacima i starom verzijom.
    queryClient.removeQueries({ queryKey: queryKeys.quizzes.allDetails, type: "inactive" });
    void queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.allDetails });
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
