import {
  BANNER_WIDTH,
  BLOCK_TYPE,
  COLUMN_COUNT,
  IMAGE_POSITION,
  STEPS_DIRECTION,
  TEXT_ALIGN,
  VIDEO_SIZE,
  type BlockType,
} from "@shared/constants/pageBlock.const";
import type { BlockData, PageBlock } from "@shared/validation/pageBlock.schema";
import { BLOCK_DEFAULTS } from "../content/blockDefaults.const";
import { CONTENT_COLOR } from "../content/contentColors.const";
import { createCard } from "../content/createCard";
import { createStat } from "../content/Stats";
import { createChecklistItem, createQuestion, createStep } from "./ListBlocks";

const { LEFT, CENTER } = TEXT_ALIGN;
const BUTTON_START_RADIUS = 8;

const EMPTY_DATA: { [TType in BlockType]: () => BlockData[TType] } = {
  [BLOCK_TYPE.HEADING]: () => ({ text: "", align: CENTER }),
  [BLOCK_TYPE.SUBHEADING]: () => ({ text: "", align: CENTER }),
  [BLOCK_TYPE.TEXT]: () => ({
    body: { type: "doc", content: [{ type: "paragraph", attrs: { textAlign: null } }] },
    align: LEFT,
  }),
  [BLOCK_TYPE.IMAGE]: () => ({ image: null, alt: "", caption: "" }),
  [BLOCK_TYPE.VIDEO]: () => ({ url: "", title: "", isAutoplay: false }),
  [BLOCK_TYPE.YOUTUBE]: () => ({ url: "", title: "", isAutoplay: false, size: VIDEO_SIZE.LARGE }),
  [BLOCK_TYPE.BUTTON]: () => ({
    label: "",
    link: "",
    background: CONTENT_COLOR.BUTTON_BACKGROUND,
    textColor: CONTENT_COLOR.BUTTON_TEXT,
    radius: BUTTON_START_RADIUS,
    isFullWidth: false,
    align: LEFT,
  }),
  [BLOCK_TYPE.CARDS]: () => ({ title: "", items: [createCard()] }),
  [BLOCK_TYPE.STATS]: () => ({
    title: "",
    items: [createStat()],
    background: CONTENT_COLOR.STAT_BACKGROUND,
    valueColor: CONTENT_COLOR.STAT_VALUE,
    isValueBold: true,
    isValueItalic: false,
    labelColor: CONTENT_COLOR.STAT_LABEL,
    isLabelBold: false,
    isLabelItalic: false,
    align: CENTER,
  }),
  [BLOCK_TYPE.STEPS]: () => ({ title: "", direction: STEPS_DIRECTION.VERTICAL, items: [createStep()], align: LEFT }),
  [BLOCK_TYPE.FAQ]: () => ({ title: "", items: [createQuestion()] }),
  [BLOCK_TYPE.CHECKLIST]: () => ({ intro: "", items: [createChecklistItem()], align: LEFT }),
  [BLOCK_TYPE.TESTIMONIAL]: () => ({ quote: "", author: "", imagePosition: IMAGE_POSITION.NONE, image: null }),
  [BLOCK_TYPE.BANNER]: () => ({
    text: "",
    icon: "",
    color: CONTENT_COLOR.BANNER,
    width: BANNER_WIDTH.FULL,
    align: LEFT,
  }),
  [BLOCK_TYPE.ARTICLES]: () => ({ title: "", chipColor: CONTENT_COLOR.ARTICLES, linkColor: CONTENT_COLOR.ARTICLES }),
  [BLOCK_TYPE.QUIZ]: () => ({ slug: "", title: "" }),
  [BLOCK_TYPE.COLUMNS]: () => ({ columns: Array.from({ length: COLUMN_COUNT.MIN }, () => ({ blocks: [] })) }),
};

export function createBlock(type: BlockType): PageBlock {
  const block = {
    id: crypto.randomUUID(),
    type,
    ...BLOCK_DEFAULTS,
    data: EMPTY_DATA[type](),
  };
  // `EMPTY_DATA` je po vrsti, pa podaci uvijek odgovaraju vrsti; TypeScript to kroz indeks ne može zaključiti.
  return block as PageBlock;
}
