import type { ReactNode } from "react";
import { Redirect, useLocation } from "wouter";
import { CLIENT_ROUTE, isPublicRoute } from "../../app/clientRoutes.const";
import { useCurrentUser } from "./useCurrentUser";

/** Otvara se i prijavljenoj osobi bez ličnih podataka: toj osobi system admin šalje link za novu lozinku. */
const ALLOWED_ROUTES: readonly string[] = [CLIENT_ROUTE.COMPLETE_PROFILE, CLIENT_ROUTE.NEW_PASSWORD];

/** Račun bez ličnih podataka sa stranica aplikacije ide na „Dopuni podatke“; podatke mu do tada ne daje ni server. */
export function ProfileGate({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { data: user } = useCurrentUser();
  const isAllowed = ALLOWED_ROUTES.includes(location) || isPublicRoute(location);
  if (user?.mustCompleteProfile && !isAllowed) return <Redirect to={CLIENT_ROUTE.COMPLETE_PROFILE} replace />;
  return children;
}
