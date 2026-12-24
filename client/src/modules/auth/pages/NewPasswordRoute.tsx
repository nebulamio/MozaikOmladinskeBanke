import { useLayoutEffect, useSyncExternalStore } from "react";
import { PASSWORD_RESET_LINK_PARAM } from "@shared/constants/passwordResetLink.const";
import { GuestRoute } from "../GuestRoute";
import { LinkPasswordPage } from "./LinkPasswordPage";
import { NewPasswordPage } from "./NewPasswordPage";

/** Token stoji iza `#`, pa ga browser ne šalje serveru i ne ostaje u dnevnicima pristupa. */
const readTokenFromUrl = () => new URLSearchParams(window.location.hash.slice(1)).get(PASSWORD_RESET_LINK_PARAM);

/** Token sklonjen iz adrese; stoji uz stavku historije, pa link radi i poslije osvježavanja i dugmeta Nazad. */
function readTokenFromHistory(): string | null {
  const state: unknown = window.history.state;
  if (typeof state !== "object" || state === null || !(PASSWORD_RESET_LINK_PARAM in state)) return null;
  const token = state[PASSWORD_RESET_LINK_PARAM];
  return typeof token === "string" ? token : null;
}

const readLinkToken = () => readTokenFromUrl() ?? readTokenFromHistory();

/** Drugi link otvoren u istom tabu mijenja samo dio iza `#`, pa se stranica ne učitava ponovo. */
function onHashChange(notify: () => void): () => void {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}

/** Link iz emaila radi i kad je na uređaju neko prijavljen; unos koda je samo za osobu koja nije prijavljena. */
export function NewPasswordRoute() {
  const token = useSyncExternalStore(onHashChange, readLinkToken);

  // Analitika bilježi punu adresu, pa token u njoj ne smije ostati.
  useLayoutEffect(() => {
    if (token !== null && readTokenFromUrl() !== null) {
      window.history.replaceState({ [PASSWORD_RESET_LINK_PARAM]: token }, "", window.location.pathname);
    }
  }, [token]);

  if (token !== null) return <LinkPasswordPage key={token} token={token} />;
  return (
    <GuestRoute>
      <NewPasswordPage />
    </GuestRoute>
  );
}
