const BASE =
  "inline-flex min-h-touch items-center justify-center rounded-field px-4 font-semibold transition-colors aria-disabled:cursor-not-allowed aria-disabled:opacity-60";

/** Izgled dugmeta; koristi ga i link koji izgleda kao dugme. */
export const BUTTON_STYLE = {
  primary: `${BASE} bg-brand-strong text-on-brand not-aria-disabled:hover:bg-brand-deep`,
  outline: `${BASE} border border-brand bg-card text-brand-strong not-aria-disabled:hover:bg-surface`,
} as const;

/** Tekstualni link ili dugme u redu, s dovoljno velikom površinom za dodir. */
export const TEXT_LINK_STYLE =
  "inline-flex min-h-touch items-center font-semibold text-brand-strong not-aria-disabled:hover:underline aria-disabled:cursor-not-allowed aria-disabled:text-muted";
