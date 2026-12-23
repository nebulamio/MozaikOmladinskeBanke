const BASE =
  "inline-flex min-h-touch items-center justify-center rounded-field px-4 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

/** Izgled dugmeta; koristi ga i link koji izgleda kao dugme. */
export const BUTTON_STYLE = {
  primary: `${BASE} bg-brand-strong text-white enabled:hover:bg-brand-deep [a&]:hover:bg-brand-deep`,
  outline: `${BASE} border border-brand bg-white text-brand-strong hover:bg-surface`,
} as const;

/** Tekstualni link ili dugme u redu, s dovoljno velikom površinom za dodir. */
export const TEXT_LINK_STYLE =
  "inline-flex min-h-touch items-center font-semibold text-brand-strong hover:underline disabled:cursor-not-allowed disabled:text-muted disabled:no-underline";
