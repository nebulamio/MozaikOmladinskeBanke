const BASE =
  "inline-flex min-h-touch items-center justify-center rounded-field px-4 font-semibold transition-colors aria-disabled:cursor-not-allowed aria-disabled:opacity-60";

/** Izgled dugmeta; koristi ga i link koji izgleda kao dugme. */
export const BUTTON_STYLE = {
  primary: `${BASE} bg-brand-strong text-on-brand not-aria-disabled:hover:bg-brand-deep`,
  outline: `${BASE} border border-brand bg-card text-brand-strong not-aria-disabled:hover:bg-surface`,
  danger: `${BASE} bg-danger text-on-brand not-aria-disabled:hover:brightness-90`,
} as const;

/** Dugme koje je samo ikona; uz njega uvijek ide `aria-label`. */
export const ICON_BUTTON_STYLE =
  "inline-flex size-touch shrink-0 items-center justify-center rounded-field text-brand-strong hover:bg-surface";

/** Tekstualni link ili dugme u redu, s dovoljno velikom površinom za dodir. */
export const TEXT_LINK_STYLE =
  "inline-flex min-h-touch items-center font-semibold text-brand-strong not-aria-disabled:hover:underline aria-disabled:cursor-not-allowed aria-disabled:text-muted";
