import { useSyncExternalStore } from "react";
import { PASSWORD_RESET_LINK_PARAM } from "@shared/constants/passwordResetLink.const";
import { GuestRoute } from "../GuestRoute";
import { LinkPasswordPage } from "./LinkPasswordPage";
import { NewPasswordPage } from "./NewPasswordPage";

/** Token stoji iza `#`, pa ga browser ne šalje serveru i ne ostaje u dnevnicima pristupa. */
const readLinkToken = () => new URLSearchParams(window.location.hash.slice(1)).get(PASSWORD_RESET_LINK_PARAM);

/** Drugi link otvoren u istom tabu mijenja samo dio iza `#`, pa se stranica ne učitava ponovo. */
function onHashChange(notify: () => void): () => void {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}

/** Link iz emaila radi i kad je na uređaju neko prijavljen; unos koda je samo za osobu koja nije prijavljena. */
export function NewPasswordRoute() {
  const token = useSyncExternalStore(onHashChange, readLinkToken);
  if (token !== null) return <LinkPasswordPage key={token} token={token} />;
  return (
    <GuestRoute>
      <NewPasswordPage />
    </GuestRoute>
  );
}
