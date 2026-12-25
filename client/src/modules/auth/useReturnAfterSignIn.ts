import { useSearch } from "wouter/use-browser-location";
import { CLIENT_ROUTE } from "../../app/clientRoutes.const";
import { safeReturnPath } from "./safeReturnPath";

/** Ide kroz adresu, a ne kroz historiju, da preživi osvježavanje i otvaranje linka u novoj kartici. */
const RETURN_PATH_PARAM = "povratak";

/** Adresa ekrana prijave, registracije ili dopune podataka, poslije kojeg se osoba vraća na `returnPath`. */
export function withReturnPath(route: string, returnPath: string | null): string {
  return returnPath === null ? route : `${route}?${new URLSearchParams({ [RETURN_PATH_PARAM]: returnPath })}`;
}

/** Gdje osoba ide poslije prijave: stranica s koje je došla ili početna. */
export function useReturnAfterSignIn() {
  const returnPath = safeReturnPath(new URLSearchParams(useSearch()).get(RETURN_PATH_PARAM));
  return {
    destination: returnPath ?? CLIENT_ROUTE.HOME,
    /** Prelaz na drugi ekran prijave koji ne gubi povratak. */
    keepReturn: (route: string) => withReturnPath(route, returnPath),
  };
}
