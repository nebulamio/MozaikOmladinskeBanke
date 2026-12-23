import type { ReactNode } from "react";
import { Redirect } from "wouter";
import { CLIENT_ROUTE } from "../../app/clientRoutes.const";
import { LoadError } from "../../components/ui/LoadError";
import { LoadingState } from "../../components/ui/LoadingState";
import { useCurrentUser } from "./useCurrentUser";

/** Stranica za svaku prijavljenu osobu, bez posebnog prava. */
export function SignedInRoute({ children }: { children: ReactNode }) {
  const { data: user, error, refetch } = useCurrentUser();
  if (user) return children;
  if (user === null) return <Redirect to={CLIENT_ROUTE.SIGN_IN} replace />;
  return error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />;
}
