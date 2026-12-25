import { useEffect, type ReactNode } from "react";
import { useLocation } from "wouter";
import { useCurrentUser } from "../../modules/auth/useCurrentUser";
import { useMyAccess } from "../../modules/access/useMyAccess";
import { MosaicMotionProvider } from "../../components/ui/mosaic/MosaicMotionContext";
import { CookieBanner } from "../../modules/cookie-consent/CookieBanner";
import { CookieSettingsCornerButton } from "../../modules/cookie-consent/CookieSettingsButton";
import { CLIENT_ROUTE, isCallsRoute, isPublicRoute } from "../clientRoutes.const";
import { useServerCanonical } from "../useServerCanonical";
import { AppHeader } from "./AppHeader";
import { PageActionsSlot } from "./PageActions";
import { Sidebar } from "./Sidebar";
import { useReturnPath } from "./useReturnPath";
import { WaitingDock } from "./WaitingDock";

/** Prijavljena osoba u svom prostoru ima meni; na javnim stranicama vidi isto što i posjetilac. */
export function AppLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { data: user } = useCurrentUser();
  const { data: access } = useMyAccess();
  const isSystemAdmin = Boolean(user && access?.isSystemAdmin);
  const screens = user && access ? access.screens : [];
  const isPublic = isPublicRoute(location);
  // Dok osoba ne dopuni lične podatke, meni aplikacije joj ne treba: ništa iz njega ne bi radilo.
  const isInMySpace = Boolean(user) && !user?.mustCompleteProfile && !isPublic;
  const returnPath = useReturnPath(isInMySpace);
  // Landing, pozivi, prijava i registracija (`AuthPage`) su na bijelom; ostale stranice bez menija zadržavaju podlogu ispod kartice.
  const isOnWhite = location === CLIENT_ROUTE.LANDING || isCallsRoute(location);
  const pageBackgroundStyle = isInMySpace ? "bg-canvas" : "has-data-auth-page:bg-card";
  const backgroundStyle = isOnWhite ? "bg-card" : pageBackgroundStyle;

  useServerCanonical(location);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  return (
    <div className={`group/layout flex min-h-dvh flex-col ${backgroundStyle}`}>
      {/* Prvo u redoslijedu, da se do njega tastaturom dođe odmah. */}
      <CookieBanner />
      <AppHeader
        screens={screens}
        isSystemAdmin={isSystemAdmin}
        isInMySpace={isInMySpace}
        returnPath={returnPath}
      />
      <PageActionsSlot />
      <div className="flex flex-1">
        {isInMySpace && <Sidebar screens={screens} isSystemAdmin={isSystemAdmin} />}
        {/* Dodatni razmak: „Šta čeka mene“ stoji uz ivicu, a na uskom ekranu preko dna liste; tamo je i dugme za kolačiće. */}
        {/* Okvir po kojem traka preko cijele širine zna koliko je mjesta; pomak je razlika desnog i lijevog razmaka. */}
        <div className={`@container min-w-0 flex-1 ${isInMySpace ? "lg:[--content-shift:1rem]" : ""}`}>
          <main className={`px-3 py-4 sm:px-6 sm:py-5 ${isInMySpace ? "max-lg:pb-corner lg:pr-14" : "max-lg:pb-18"}`}>
            <MosaicMotionProvider>{children}</MosaicMotionProvider>
          </main>
        </div>
      </div>
      {/* Na uskom ekranu bi prekrila polja i dugme za slanje, pa ih nema dok je na stranici forma. */}
      <div className="max-lg:group-has-[main_form]/layout:hidden">
        {isInMySpace && <WaitingDock />}
        <CookieSettingsCornerButton hasDock={isInMySpace} />
      </div>
    </div>
  );
}
