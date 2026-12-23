import {
  BLOCK_SPACING,
  BLOCK_TONE,
  BUTTON_VARIANT,
  IMAGE_POSITION,
  STEPS_DIRECTION,
  TEXT_ALIGN,
  VIDEO_SIZE,
} from "@shared/constants/pageBlock.const";

/** Postavke s ponuđenim izborom; nazivi su u katalogu pod istim ključevima. */
export const SELECT_SETTINGS = {
  align: TEXT_ALIGN,
  spacing: BLOCK_SPACING,
  tone: BLOCK_TONE,
  variant: BUTTON_VARIANT,
  size: VIDEO_SIZE,
  imagePosition: IMAGE_POSITION,
  direction: STEPS_DIRECTION,
} as const;
export type SelectSetting = keyof typeof SELECT_SETTINGS;

/** Postavke koje se samo uključe. */
export type SwitchSetting = "isAutoplay" | "isFullWidth" | "isDecorative";
