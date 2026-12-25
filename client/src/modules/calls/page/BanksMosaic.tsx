/** Raspored kockica u tri reda po sedam; prazno mjesto ostaje bez kockice. */
const TILES = [
  "", "", "", "", "bg-brand", "bg-navy-soft", "bg-accent-strong",
  "", "bg-line", "bg-navy-soft", "bg-brand", "bg-accent-strong", "bg-accent", "bg-navy-soft",
  "bg-brand", "bg-line", "bg-brand", "bg-accent", "bg-accent-strong", "bg-brand", "bg-navy-soft",
] as const;

/** Kockice u uglu trake s bankama; ukras, samo na širem ekranu. */
export function BanksMosaic() {
  return (
    <span aria-hidden="true" className="float-right ml-6 hidden grid-cols-7 gap-1 sm:grid">
      {TILES.map((tone, tile) => (
        <span key={tile} className={`size-4.5 rounded ${tone}`} />
      ))}
    </span>
  );
}
