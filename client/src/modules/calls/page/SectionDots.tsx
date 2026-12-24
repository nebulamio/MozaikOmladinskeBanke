/** Boje kockica, redom; svaka cjelina počinje od sljedeće. */
const DOT_TONES = ["bg-accent-strong", "bg-brand", "bg-accent", "bg-navy"] as const;
const DOT_COUNT = 3;

/** Tri kockice iznad naslova cjeline; ukras. */
export function SectionDots({ offset }: { offset: number }) {
  return (
    <span aria-hidden="true" className="mb-4 flex gap-1">
      {Array.from({ length: DOT_COUNT }, (_, dot) => (
        <span key={dot} className={`size-4.5 rounded ${DOT_TONES[(offset + dot) % DOT_TONES.length] ?? DOT_TONES[0]}`} />
      ))}
    </span>
  );
}
