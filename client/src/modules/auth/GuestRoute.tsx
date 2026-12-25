import type { ReactNode } from "react";
import { Redirect } from "wouter";
import { CLIENT_ROUTE } from "../../app/clientRoutes.const";
import { LoadingState } from "../../components/ui/LoadingState";
import { useCurrentUser } from "./useCurrentUser";
import { useReturnAfterSignIn } from "./useReturnAfterSignIn";

/** Ekran samo za osobu koja nije prijavljena; prijavljena ide na stranicu s koje je došla ili na početnu. */
export function GuestRoute({ children }: { children: ReactNode }) {
  // Ne `isPending`: poslije neuspjelog čitanja svako novo ga vraća, pa bi se popunjena forma izgubila.
  const { data: user, isFetched } = useCurrentUser();
  const { destination, keepReturn } = useReturnAfterSignIn();
  if (!isFetched) return <LoadingState />;
  // Javna stranica se otvara i bez ličnih podataka, pa dopuna ide prije povratka na nju.
  if (user) return <Redirect to={user.mustCompleteProfile ? keepReturn(CLIENT_ROUTE.COMPLETE_PROFILE) : destination} replace />;
  return children;
}
