import {
  BLOCK_SPACING,
  BLOCK_TONE,
  BLOCK_TYPE,
  BUTTON_VARIANT,
  COLUMN_COUNT,
  CONTENT_ICON,
  IMAGE_POSITION,
  STEPS_DIRECTION,
  TEXT_ALIGN,
  VIDEO_SIZE,
  type BlockType,
} from "@shared/constants/pageBlock.const";
import type { BlockData } from "@shared/validation/pageBlock.schema";
import { createCard } from "../content/Cards";
import { createStat } from "../content/Stats";
import { createChecklistItem, createQuestion, createStep } from "./ListBlocks";

const align = TEXT_ALIGN.LEFT;

const EMPTY_DATA: { [TType in BlockType]: () => BlockData[TType] } = {
  [BLOCK_TYPE.HEADING]: () => ({ text: "", align }),
  [BLOCK_TYPE.SUBHEADING]: () => ({ text: "", align }),
  [BLOCK_TYPE.TEXT]: () => ({ body: { type: "doc", content: [{ type: "paragraph" }] }, align }),
  [BLOCK_TYPE.IMAGE]: () => ({ image: null, isDecorative: false, alt: "", caption: "" }),
  [BLOCK_TYPE.VIDEO]: () => ({ url: "", title: "", isAutoplay: false }),
  [BLOCK_TYPE.YOUTUBE]: () => ({ url: "", title: "", isAutoplay: false, size: VIDEO_SIZE.LARGE }),
  [BLOCK_TYPE.BUTTON]: () => ({ label: "", link: "", variant: BUTTON_VARIANT.PRIMARY, isFullWidth: false, align }),
  [BLOCK_TYPE.CARDS]: () => ({ title: "", items: [createCard()] }),
  [BLOCK_TYPE.STATS]: () => ({ title: "", items: [createStat()], tone: BLOCK_TONE.BLUE, align: TEXT_ALIGN.CENTER }),
  [BLOCK_TYPE.STEPS]: () => ({ title: "", direction: STEPS_DIRECTION.VERTICAL, items: [createStep()] }),
  [BLOCK_TYPE.FAQ]: () => ({ title: "", items: [createQuestion()] }),
  [BLOCK_TYPE.CHECKLIST]: () => ({ intro: "", items: [createChecklistItem()] }),
  [BLOCK_TYPE.TESTIMONIAL]: () => ({ quote: "", author: "", imagePosition: IMAGE_POSITION.NONE, image: null }),
  [BLOCK_TYPE.BANNER]: () => ({ text: "", icon: CONTENT_ICON.INFO, tone: BLOCK_TONE.BLUE, align }),
  [BLOCK_TYPE.COLUMNS]: () => ({ columns: Array.from({ length: COLUMN_COUNT.MIN }, () => ({ blocks: [] })) }),
};

export function createBlock(type: BlockType) {
  return {
    id: crypto.randomUUID(),
    type,
    isHidden: false,
    spacing: BLOCK_SPACING.MEDIUM,
    data: EMPTY_DATA[type](),
  };
}
