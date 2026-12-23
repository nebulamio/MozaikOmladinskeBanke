import { useEffect, type ReactNode } from "react";
import { useLocation } from "wouter";
import { useCurrentUser } from "../../modules/auth/useCurrentUser";
import { useMyAccess } from "../../modules/access/useMyAccess";
import { AppHeader } from "./AppHeader";
import { ScreenNav } from "./ScreenNav";

export function AppLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { data: user } = useCurrentUser();
  const { data: access } = useMyAccess();
  const screens = user && access ? access.screens : [];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader screens={screens} />
      <div className="flex flex-1">
        {screens.length > 0 && (
          <aside className="hidden w-sidebar shrink-0 border-r border-line bg-card py-4 pr-2 lg:block">
            <div className="sticky top-[calc(var(--spacing-header)+1rem)]">
              <ScreenNav screens={screens} />
            </div>
          </aside>
        )}
        <main className="min-w-0 flex-1 px-3 py-6 sm:px-4 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
