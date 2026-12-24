import type { CallFact } from "./useCallFacts";
import { TILE_STYLE, TILE_TONE, type TileTone } from "./callList.const";
import { TileText } from "./TileText";

/** Boje kockica, redom. */
const TONES = ["orange", "strong", "accent", "navy"] as const satisfies readonly TileTone[];

/** Kockice uz poziv; na telefonu po dvije u redu, a neparna zadnja zauzima cijeli red. */
export function FactTiles({ facts, className = "" }: { facts: readonly CallFact[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {facts.map(({ key, value, label }, index) => (
        <li
          key={key}
          className={`min-h-23 flex-1 basis-2/5 @2xl:min-h-28 @2xl:basis-0 ${TILE_STYLE} ${TILE_TONE[TONES[index % TONES.length] ?? TONES[0]]}`}
        >
          <TileText value={value} label={label} />
        </li>
      ))}
    </ul>
  );
}

/** Iste činjenice u jednom redu, kad su kockice zauzete odbrojavanjem. */
export function FactList({ facts }: { facts: readonly CallFact[] }) {
  return (
    <ul className="flex flex-wrap gap-2 text-hint text-muted">
      {facts.map(({ key, value, label }) => (
        <li key={key} className="flex items-center rounded-field bg-surface px-3 py-2">
          <TileText value={value} label={label} valueClassName="text-base text-ink" />
        </li>
      ))}
    </ul>
  );
}
