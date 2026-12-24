import { useEffect, type ReactNode } from "react";
import { useLocation } from "wouter";
import { PUBLIC_PAGE } from "@shared/constants/publicPage.const";
import { useCurrentUser } from "../../modules/auth/useCurrentUser";
import { useMyAccess } from "../../modules/access/useMyAccess";
import { MosaicMotionProvider } from "../../components/ui/mosaic/MosaicMotionContext";
import { CookieBanner } from "../../modules/cookie-consent/CookieBanner";
import { CookieSettingsCornerButton } from "../../modules/cookie-consent/CookieSettingsButton";
import { isPublicRoute, PUBLIC_PAGE_ROUTE } from "../clientRoutes.const";
import { useServerCanonical } from "../useServerCanonical";
import { AppHeader } from "./AppHeader";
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
  // Landing izgleda isto i dok se uređuje.
  const landing = PUBLIC_PAGE_ROUTE[PUBLIC_PAGE.LANDING];
  const isLanding = location === landing.view || location === landing.edit;
  // Naslovi u aplikaciji, na prijavi i na landingu su Inter; ostale javne stranice zadržavaju Space Grotesk.
  const headingStyle = isPublic && !isLanding ? "" : "[--font-heading:var(--font-sans)]";
  // Landing, prijava i registracija (`AuthPage`) su na bijelom; ostale stranice bez menija zadržavaju podlogu ispod kartice.
  const pageBackgroundStyle = isInMySpace ? "bg-canvas" : "has-data-auth-page:bg-card";
  const backgroundStyle = isLanding ? "bg-card" : pageBackgroundStyle;

  useServerCanonical(location);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  return (
    <div className={`flex min-h-dvh flex-col ${headingStyle} ${backgroundStyle}`}>
      {/* Prvo u redoslijedu, da se do njega tastaturom dođe odmah. */}
      <CookieBanner />
      <AppHeader
        screens={screens}
        isSystemAdmin={isSystemAdmin}
        isInMySpace={isInMySpace}
        returnPath={returnPath}
      />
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
      {isInMySpace && <WaitingDock />}
      <CookieSettingsCornerButton hasDock={isInMySpace} />
    </div>
  );
}
