import type { ReactNode } from "react";

/** Naslov dijela unutar panela. */
export function SectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="mb-2 text-hint font-bold text-muted">{children}</h3>;
}
