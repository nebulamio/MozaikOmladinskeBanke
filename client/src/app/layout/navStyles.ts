/** Prelaz mišem ne smije prekriti boju otvorene stranice, ni zatvorenog modula u kojem je ona. */
const ROW_STATE_STYLE =
  "rounded-field transition-colors not-aria-[current]:hover:bg-navy-soft aria-[current]:bg-brand-strong aria-[current]:text-on-brand forced-colors:aria-[current]:underline";

/** Red menija na tamnoplavoj podlozi, s ikonom lijevo. */
export const NAV_ROW_STYLE = `flex min-h-touch w-full items-center gap-3 px-3 text-left font-semibold text-on-brand ${ROW_STATE_STYLE}`;

/** Žuta ikona pokazuje gdje se osoba nalazi. */
export const navIconStyle = (isCurrent: boolean) => `size-5 shrink-0 ${isCurrent ? "text-accent" : "text-on-navy-muted"}`;

/** Ekran u modulu; naziv stoji ispod naziva modula, desno od ikone. */
export const NAV_SCREEN_STYLE = `flex min-h-touch items-center pr-3 text-on-navy aria-[current=page]:font-semibold lg:min-h-control ${ROW_STATE_STYLE}`;
