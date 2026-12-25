import { FULL_WIDTH_STYLE } from "../../../components/ui/fullWidthStyle";

/**
 * Okvir stranice: u širini sadržaja, s bijelom podlogom do ivica ekrana, kao na landingu. Podloga pokriva i razmak
 * koji `AppLayout` ostavlja iznad i ispod stranice, da uz zaglavlje i na dnu ne ostane traka druge boje.
 */
export const PAGE_STYLE = `mx-auto w-full max-w-screen ${FULL_WIDTH_STYLE} before:-top-4 before:-bottom-18 before:bg-card sm:before:-top-5 lg:before:-bottom-5`;

/** Cjelina stranice: traka preko cijele širine s razmakom iznad i ispod sadržaja. */
export const BAND_STYLE = `${FULL_WIDTH_STYLE} py-10 @4xl:py-12`;

/** Podloge cjelina se smjenjuju: bijela s linijom iznad, pa svijetloplava. */
export const BAND_TONE_STYLE = ["before:border-t before:border-divider before:bg-card", "before:bg-surface"] as const;

/** Na širokom ekranu naslov cjeline stoji lijevo, a sadržaj desno. */
export const SPLIT_STYLE = "grid gap-x-12 gap-y-5 @4xl:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]";

export const SECTION_TITLE_STYLE = "font-heading text-2xl leading-tight font-bold tracking-tight text-balance sm:text-3xl";

/** Okvir fokusa na tamnoplavoj podlozi. */
export const ON_NAVY_FOCUS_STYLE = "focus-visible:outline-on-brand";

/** Dio koji je sakriven od posjetilaca, a osoba koja uređuje ga i dalje vidi; okvir ne smanjuje kontrast teksta. */
export const HIDDEN_PART_STYLE = "rounded-panel outline-2 outline-offset-4 outline-field outline-dashed";
