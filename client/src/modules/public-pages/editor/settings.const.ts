import {
  BANNER_WIDTH,
  BLOCK_SPACING,
  ICON_POSITION,
  ICON_SHAPE,
  IMAGE_POSITION,
  STEPS_DIRECTION,
  TEXT_ALIGN,
  VIDEO_SIZE,
} from "@shared/constants/pageBlock.const";
import type { ColorPalette } from "../content/contentColors.const";

/** Postavke s ponuđenim izborom; nazivi su u katalogu pod istim ključevima. */
export const SELECT_SETTINGS = {
  align: TEXT_ALIGN,
  spacing: BLOCK_SPACING,
  width: BANNER_WIDTH,
  iconShape: ICON_SHAPE,
  iconPosition: ICON_POSITION,
  size: VIDEO_SIZE,
  imagePosition: IMAGE_POSITION,
  direction: STEPS_DIRECTION,
} as const;
export type SelectSetting = keyof typeof SELECT_SETTINGS;

/** Postavke koje se samo uključe. */
export type SwitchSetting =
  | "isAutoplay"
  | "isFullWidth"
  | "isValueBold"
  | "isValueItalic"
  | "isLabelBold"
  | "isLabelItalic";

/** Boje koje osoba bira i koje se za svaku nude. */
export const COLOR_SETTINGS = {
  iconColor: "accent",
  color: "accent",
  background: "accent",
  textColor: "buttonText",
  statBackground: "statBackground",
  valueColor: "statText",
  labelColor: "statText",
  chipColor: "accent",
  linkColor: "accent",
} as const satisfies Record<string, ColorPalette>;
export type ColorSetting = keyof typeof COLOR_SETTINGS;
