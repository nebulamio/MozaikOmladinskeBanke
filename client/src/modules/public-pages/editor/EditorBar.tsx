import type { ReactNode } from "react";
import { PageActions } from "../../../app/layout/PageActions";

interface EditorBarProps {
  label: string;
  children: ReactNode;
}

/** Dugmad dok uređivanje traje, dolje desno pored dugmeta za kolačiće; na uskom ekranu stoje iznad njega. */
export function EditorBar({ label, children }: EditorBarProps) {
  return (
    <PageActions>
      <div
        role="group"
        aria-label={label}
        className="fixed right-16 bottom-[calc(var(--cookie-banner-height,0px)+1rem)] z-5 flex max-w-[calc(100vw-1.5rem)] flex-wrap items-center justify-end gap-2 rounded-panel border-2 border-accent-strong bg-warning-soft p-2 shadow-panel max-sm:right-3 max-sm:bottom-[calc(var(--cookie-banner-height,0px)+4.5rem)]"
      >
        {children}
      </div>
    </PageActions>
  );
}
