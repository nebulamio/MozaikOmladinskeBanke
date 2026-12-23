import type { ReactNode } from "react";

/** Naslov dijela unutar panela. */
export function SectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="mb-2 text-xs font-bold tracking-wider text-muted uppercase">{children}</h3>;
}
