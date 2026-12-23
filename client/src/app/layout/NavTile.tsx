import type { ComponentType } from "react";

interface NavTileProps {
  icon: ComponentType<{ className?: string }>;
  /** Žuta umjesto plave. */
  isAccent?: boolean;
}

/** Ikona u izdignutoj pločici lijevo od naziva u meniju. */
export function NavTile({ icon: Icon, isAccent = false }: NavTileProps) {
  return (
    <span className={`grid size-8.5 shrink-0 place-items-center rounded-field shadow-raised ${isAccent ? "bg-tile-accent text-warning" : "bg-tile text-brand-deep"}`}>
      <Icon className="size-4.5" />
    </span>
  );
}
