import type { ComponentType } from "react";
import { BLOCK_TYPE, type BlockSpacing, type BlockType } from "@shared/constants/pageBlock.const";
import { ArticlesBlock } from "./ArticlesBlock";
import { ButtonBlock } from "./ButtonBlock";
import { ColumnsBlock } from "./ColumnsBlock";
import { CardsBlock, ChecklistBlock, FaqBlock, StatsBlock, StepsBlock } from "./ListBlocks";
import { ImageBlock, TestimonialBlock, VideoBlock, YoutubeBlock } from "./MediaBlocks";
import { QuizBlock } from "./QuizBlock";
import { BannerBlock, HeadingBlock, SubheadingBlock, TextBlock } from "./TextBlocks";

export interface BlockViewProps {
  /** Putanja do podataka bloka. */
  name: string;
  /** U koloni i u uređivanju traka ne ide preko cijelog ekrana. */
  isContained?: boolean;
}

/** Isti prikaz u pregledu i u uređivanju; nova vrsta bloka bez prikaza ruši tsc. */
export const BLOCK_VIEW: Record<BlockType, ComponentType<BlockViewProps>> = {
  [BLOCK_TYPE.HEADING]: HeadingBlock,
  [BLOCK_TYPE.SUBHEADING]: SubheadingBlock,
  [BLOCK_TYPE.TEXT]: TextBlock,
  [BLOCK_TYPE.IMAGE]: ImageBlock,
  [BLOCK_TYPE.VIDEO]: VideoBlock,
  [BLOCK_TYPE.YOUTUBE]: YoutubeBlock,
  [BLOCK_TYPE.BUTTON]: ButtonBlock,
  [BLOCK_TYPE.CARDS]: CardsBlock,
  [BLOCK_TYPE.STATS]: StatsBlock,
  [BLOCK_TYPE.STEPS]: StepsBlock,
  [BLOCK_TYPE.FAQ]: FaqBlock,
  [BLOCK_TYPE.CHECKLIST]: ChecklistBlock,
  [BLOCK_TYPE.TESTIMONIAL]: TestimonialBlock,
  [BLOCK_TYPE.BANNER]: BannerBlock,
  [BLOCK_TYPE.ARTICLES]: ArticlesBlock,
  [BLOCK_TYPE.QUIZ]: QuizBlock,
  [BLOCK_TYPE.COLUMNS]: ColumnsBlock,
};

export const SPACING_STYLE: Record<BlockSpacing, string> = {
  none: "py-0",
  xs: "py-1",
  sm: "py-3",
  md: "py-6",
  lg: "py-10",
  xl: "py-16",
};
