import { CALL_STATUS, type CallStatus } from "@shared/constants/call.const";

/** Dijelovi liste i brojke iznad nje, ovim redom. */
export const CALL_SECTIONS = [CALL_STATUS.OPEN, CALL_STATUS.SCHEDULED, CALL_STATUS.CLOSED] as const;

/** Naslov dijela; na njega vodi brojka iz uvoda. */
export const callSectionId = (status: CallStatus) => `calls-${status}`;

/** Podloge kockica; iste boje kao na landingu. */
export const TILE_TONE = {
  strong: "bg-brand-strong text-on-brand",
  brand: "bg-brand",
  orange: "bg-accent-strong text-ink",
  accent: "bg-accent text-ink",
  navy: "bg-navy text-on-brand",
  pale: "bg-initials",
  light: "bg-line",
} as const;
export type TileTone = keyof typeof TILE_TONE;

/** Boja brojke u uvodu i u naslovu dijela. */
export const STATUS_TONE = {
  [CALL_STATUS.OPEN]: "strong",
  [CALL_STATUS.SCHEDULED]: "accent",
  [CALL_STATUS.CLOSED]: "navy",
} as const satisfies Record<CallStatus, TileTone>;

/** Polje s brojkom i opisom ispod nje. */
export const TILE_STYLE = "flex min-w-0 flex-col justify-end rounded-panel px-3.5 py-3 text-base leading-snug sm:px-4 sm:py-3.5";
export const TILE_VALUE_STYLE = "text-xl leading-tight font-bold tracking-tight wrap-anywhere sm:text-2xl";

