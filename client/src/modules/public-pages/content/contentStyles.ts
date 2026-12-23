import type { BlockTone, TextAlign } from "@shared/constants/pageBlock.const";

export const PANEL_STYLE = "rounded-panel border border-divider shadow-panel";

/** Podloga i tekst u istoj boji; svaki par ima kontrast najmanje 4,5:1. */
export const TONE_STYLE: Record<BlockTone, { soft: string; text: string }> = {
  blue: { soft: "border-line bg-surface text-brand-strong", text: "text-brand-strong" },
  orange: { soft: "border-warning-line bg-warning-soft text-warning", text: "text-warning" },
  green: { soft: "border-success-line bg-success-soft text-success", text: "text-success" },
  neutral: { soft: "border-divider bg-soft text-ink", text: "text-ink" },
};

export const ALIGN_STYLE: Record<TextAlign, { text: string; flex: string }> = {
  left: { text: "text-left", flex: "justify-start" },
  center: { text: "text-center", flex: "justify-center" },
  right: { text: "text-right", flex: "justify-end" },
};
