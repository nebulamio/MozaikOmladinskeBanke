import { useEffect, type ReactNode } from "react";
import { useLocation } from "wouter";
import { useCurrentUser } from "../../modules/auth/useCurrentUser";
import { useMyAccess } from "../../modules/access/useMyAccess";
import { AppHeader } from "./AppHeader";
import { Sidebar } from "./Sidebar";

export function AppLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { data: user } = useCurrentUser();
  const { data: access } = useMyAccess();
  const screens = user && access ? access.screens : [];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  return (
    <div className={`flex min-h-dvh flex-col ${user ? "bg-canvas" : ""}`}>
      <AppHeader screens={screens} />
      <div className="flex flex-1">
        {user && <Sidebar screens={screens} />}
        <main className="min-w-0 flex-1 px-3 py-4 sm:px-6 sm:py-5">{children}</main>
      </div>
    </div>
  );
}
