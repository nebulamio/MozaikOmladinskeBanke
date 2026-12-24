import { GRANT_TYPE, type GrantType } from "@shared/constants/bank.const";

/** Podloga u boji vrste granta: kockica uz naziv i mjesto slike dok je poziv nema. */
export const GRANT_FILL_STYLE = {
  [GRANT_TYPE.ORANGE]: "bg-accent-strong",
  [GRANT_TYPE.BLUE]: "bg-brand",
} as const satisfies Record<GrantType, string>;

/** Oznaka s nazivom vrste granta. */
export const GRANT_TAG_STYLE = {
  [GRANT_TYPE.ORANGE]: "bg-accent-strong text-ink",
  [GRANT_TYPE.BLUE]: "bg-brand-strong text-on-brand",
} as const satisfies Record<GrantType, string>;
