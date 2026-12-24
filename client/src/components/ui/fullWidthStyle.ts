/**
 * Podloga ili linija do ivica ekrana, a sadržaj ostaje u širini stranice. Širinu daje okvir u `AppLayout`;
 * ista računica kao za blok „Banner“ (`TextBlocks.tsx`).
 */
export const FULL_WIDTH_STYLE =
  "relative isolate before:absolute before:inset-y-0 before:left-[calc(50%-50cqw+var(--content-shift,0px))] before:-z-1 before:w-[100cqw]";
