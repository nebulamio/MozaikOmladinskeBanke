const BASE =
  "inline-flex min-h-touch items-center justify-center gap-2 rounded-field px-4 font-semibold transition md:min-h-control aria-disabled:cursor-not-allowed aria-disabled:opacity-60";

/** Izgled dugmeta; koristi ga i link koji izgleda kao dugme. */
export const BUTTON_STYLE = {
  primary: `${BASE} bg-brand-strong text-on-brand not-aria-disabled:hover:brightness-110`,
  secondary: `${BASE} bg-soft text-ink not-aria-disabled:hover:bg-divider`,
  /** Glavna radnja na tamnoplavoj površini i u uređivanju stranice. */
  accent: `${BASE} bg-accent text-ink not-aria-disabled:hover:brightness-105`,
  danger: `${BASE} bg-danger text-on-brand not-aria-disabled:hover:brightness-90`,
  /** Opasna radnja koja tek otvara potvrdu. */
  dangerOutline: `${BASE} border border-danger bg-card text-danger not-aria-disabled:hover:bg-danger-soft`,
} as const;

/** Dugme koje je samo ikona; uz njega uvijek ide `aria-label`. */
export const ICON_BUTTON_STYLE =
  "inline-flex size-touch shrink-0 items-center justify-center rounded-field text-muted transition-colors hover:bg-soft hover:text-ink aria-disabled:cursor-not-allowed aria-disabled:opacity-40 md:size-control";

/** Tekstualni link ili dugme u redu, s dovoljno velikom površinom za dodir. */
export const TEXT_LINK_STYLE =
  "inline-flex min-h-touch items-center font-semibold text-brand-strong not-aria-disabled:hover:underline aria-disabled:cursor-not-allowed aria-disabled:text-muted";

/** Izbor između dijelova stranice: link (`aria-current`) ili dugme (`aria-pressed`). */
export const PILL_STYLE =
  "inline-flex min-h-touch items-center rounded-field bg-soft px-4 font-semibold transition-colors hover:bg-divider aria-[current=page]:bg-brand-strong aria-[current=page]:text-on-brand aria-pressed:bg-brand-strong aria-pressed:text-on-brand md:min-h-control forced-colors:aria-[current=page]:underline forced-colors:aria-pressed:underline";

/** Isti izbor direktno na podlozi javne stranice, gdje se siva neizabranog ne vidi. */
export const PILL_ON_PAGE_STYLE = `${PILL_STYLE} not-aria-pressed:not-hover:bg-card`;

/**
 * Dugme koje lebdi u uglu: na uskom ekranu bi prekrilo polja, prekidače i dugme za slanje, pa ga nema dok su na stranici.
 * Ide na samo dugme, ne na omotač, jer bi se tako sakrio i prozor koji je iz njega otvoren. `group/layout` je u `AppLayout`.
 */
export const FLOATING_BUTTON_STYLE = "fixed z-5 max-lg:group-has-[main_:is(form,[role=switch])]/layout:invisible";
