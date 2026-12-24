import { useEffect } from "react";
import { useLocation } from "wouter";
import { normalizePath } from "@shared/pages/normalizePath";
import { CLIENT_ROUTE } from "../../app/clientRoutes.const";
import { useCurrentUser } from "../auth/useCurrentUser";
import { deleteDeniedCookies } from "./consentCookie";
import type { ConsentChoice } from "./cookieConsent.const";
import { isTrackingAllowed, loadTagManager, needsReload, trackPageView, trackUser } from "./tagManager";

/** Drži vanjske alate usklađenim s izborom osobe i javlja im otvorene stranice i prijavljenu osobu. */
export function useTagManager(consent: ConsentChoice | null): void {
  const [location] = useLocation();
  const { data: user } = useCurrentUser();
  const userId = user?.id;
  // Adresa ove stranice pri otvaranju nosi token iz emaila, a alati bilježe punu adresu.
  const hasSecretInUrl = normalizePath(location) === CLIENT_ROUTE.NEW_PASSWORD;
  const isTracked = consent !== null && isTrackingAllowed(consent) && !hasSecretInUrl;

  useEffect(() => {
    if (!consent) return;
    deleteDeniedCookies(consent);
    if (needsReload(consent)) window.location.reload();
    else if (!hasSecretInUrl) loadTagManager(consent);
  }, [consent, hasSecretInUrl]);

  useEffect(() => {
    if (isTracked && userId !== undefined) trackUser(userId);
  }, [isTracked, userId]);

  useEffect(() => {
    if (isTracked) trackPageView(location);
  }, [isTracked, location]);
}
