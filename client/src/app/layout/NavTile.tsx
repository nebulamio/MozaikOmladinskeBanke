import type { ComponentType } from "react";

/** Ikona u izdignutoj pločici lijevo od naziva u meniju. */
export function NavTile({ icon: Icon }: { icon: ComponentType<{ className?: string }> }) {
  return (
    <span className="grid size-8.5 shrink-0 place-items-center rounded-field bg-tile text-brand-deep shadow-raised">
      <Icon className="size-4.5" />
    </span>
  );
}
