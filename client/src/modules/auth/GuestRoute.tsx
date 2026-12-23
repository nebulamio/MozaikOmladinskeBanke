import type { ReactNode } from "react";
import { Redirect } from "wouter";
import { CLIENT_ROUTE } from "../../app/clientRoutes.const";
import { LoadingState } from "../../components/ui/LoadingState";
import { useCurrentUser } from "./useCurrentUser";

/** Ekran samo za osobu koja nije prijavljena; prijavljena ide na početnu. */
export function GuestRoute({ children }: { children: ReactNode }) {
  const { data: user, isPending } = useCurrentUser();
  if (isPending) return <LoadingState />;
  if (user) return <Redirect to={CLIENT_ROUTE.HOME} replace />;
  return children;
}
