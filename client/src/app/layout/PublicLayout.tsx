import { useEffect, type ReactNode } from "react";
import { useLocation } from "wouter";
import { PublicHeader } from "./PublicHeader";

export function PublicLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  return (
    <div className="flex min-h-dvh flex-col">
      <PublicHeader />
      <main className="flex-1 px-3 py-6 sm:px-4 sm:py-8">{children}</main>
    </div>
  );
}
