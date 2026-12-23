import { useEffect, type ReactNode } from "react";
import { useLocation } from "wouter";
import { useCurrentUser } from "../../modules/auth/useCurrentUser";
import { useMyAccess } from "../../modules/access/useMyAccess";
import { AppHeader } from "./AppHeader";
import { Sidebar } from "./Sidebar";
import { WaitingDock } from "./WaitingDock";

export function AppLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { data: user } = useCurrentUser();
  const { data: access } = useMyAccess();
  const isSystemAdmin = Boolean(user && access?.isSystemAdmin);
  const screens = user && access ? access.screens : [];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  return (
    <div className={`flex min-h-dvh flex-col ${user ? "bg-canvas" : ""}`}>
      <AppHeader screens={screens} isSystemAdmin={isSystemAdmin} />
      <div className="flex flex-1">
        {user && <Sidebar screens={screens} isSystemAdmin={isSystemAdmin} />}
        {/* Dodatni razmak: „Šta čeka mene“ stoji uz ivicu, a na uskom ekranu preko dna liste. */}
        {/* Okvir po kojem traka preko cijele širine zna koliko je mjesta; pomak je razlika desnog i lijevog razmaka. */}
        <div className={`@container min-w-0 flex-1 ${user ? "lg:[--content-shift:1rem]" : ""}`}>
          <main className={`px-3 py-4 sm:px-6 sm:py-5 ${user ? "max-lg:pb-40 lg:pr-14" : ""}`}>{children}</main>
        </div>
      </div>
      {user && <WaitingDock />}
    </div>
  );
}
