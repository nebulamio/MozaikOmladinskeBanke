import type { CSSProperties } from "react";
import type { TextAlign, TextSize } from "@shared/constants/pageBlock.const";

export const PANEL_STYLE = "rounded-panel border border-divider shadow-panel";

export const ALIGN_STYLE: Record<TextAlign, { text: string; flex: string }> = {
  left: { text: "text-left", flex: "justify-start" },
  center: { text: "text-center", flex: "justify-center" },
  right: { text: "text-right", flex: "justify-end" },
};

export const TEXT_SIZE_VALUE: Record<TextSize, string> = {
  small: "0.8125rem",
  medium: "1.125rem",
  large: "1.5rem",
  xl: "2rem",
};

/** Blijeda podloga i ivica u boji koju je osoba izabrala. */
export function tintStyle(color: string, background: number, border: number): CSSProperties {
  const mix = (share: number) => `color-mix(in srgb, ${color} ${share}%, transparent)`;
  return { color, backgroundColor: mix(background), borderColor: mix(border) };
}
