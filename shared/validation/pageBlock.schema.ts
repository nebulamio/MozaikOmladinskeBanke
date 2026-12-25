import { z } from "zod";
import { ErrorKey } from "../constants/errorKeys.const";
import {
  BANNER_WIDTH,
  BLOCK_COUNT_MAX,
  BLOCK_ITEM_COUNT_MAX,
  BLOCK_SPACING,
  BLOCK_TYPE,
  BUTTON_RADIUS,
  COLUMN_COUNT,
  EMOJI_MAX_LENGTH,
  ICON_POSITION,
  ICON_SHAPE,
  IMAGE_POSITION,
  STEPS_DIRECTION,
  TEXT_ALIGN,
  VIDEO_SIZE,
  type BlockType,
} from "../constants/pageBlock.const";
import { PAGE_TEXT_MAX_LENGTH } from "../constants/publicPage.const";
import { QUIZ_TITLE_MAX_LENGTH } from "../constants/quiz.const";
import { SLUG_PATTERN } from "../constants/slug.const";
import { BLOCK_ID_PATTERN, buttonLinkSchema, linkedBlockId, videoUrlSchema, youtubeUrlSchema } from "./contentLink";
import { richTextSchema } from "./richText.schema";
import { cleanText, HEX_COLOR_PATTERN, requiredText } from "./text";

const KEY = ErrorKey.VALIDATION;

export const labelText = requiredText(KEY.TEXT_REQUIRED, KEY.TEXT_TOO_LONG, PAGE_TEXT_MAX_LENGTH.LABEL);
export const titleText = requiredText(KEY.TEXT_REQUIRED, KEY.TEXT_TOO_LONG, PAGE_TEXT_MAX_LENGTH.TITLE);
const longText = requiredText(KEY.TEXT_REQUIRED, KEY.TEXT_TOO_LONG, PAGE_TEXT_MAX_LENGTH.DESCRIPTION);
/** Smije ostati prazan; tada se na stranici ne prikazuje. */
export const optionalTextUpTo = (maxLength: number) =>
  z.string().overwrite(cleanText).max(maxLength, { error: KEY.TEXT_TOO_LONG });
export const optionalText = optionalTextUpTo(PAGE_TEXT_MAX_LENGTH.DESCRIPTION);

/** Dimenzije stoje uz id, da stranica rezerviše mjesto prije nego što se slika učita. */
export const pageImageSchema = z.object({
  id: z.uuid(),
  // Dimenzije se čuvaju i u `integer` kolonama.
  width: z.int32().positive(),
  height: z.int32().positive(),
});
export type PageImage = z.infer<typeof pageImageSchema>;
const image = pageImageSchema.nullable();

/** Najmanje jedna stavka. */
export function itemList<TItem extends z.ZodType>(item: TItem) {
  return z.array(item).min(1, { error: KEY.ITEM_REQUIRED }).max(BLOCK_ITEM_COUNT_MAX, { error: KEY.TOO_MANY_ITEMS });
}

const color = z.string().regex(HEX_COLOR_PATTERN);

/** Ključ iz `CONTENT_ICON`, emoji ili prazno. Emoji se sastoji i od nevidljivih znakova, pa ih `cleanText` ne smije dirati. */
export const iconSchema = z
  .string()
  .overwrite((value) => value.replace(/[\p{Cc}\p{Cs}]/gu, "").trim())
  .max(EMOJI_MAX_LENGTH, { error: KEY.TEXT_TOO_LONG });

export const cardSchema = z.object({
  icon: iconSchema,
  iconShape: z.enum(ICON_SHAPE),
  iconColor: color,
  iconPosition: z.enum(ICON_POSITION),
  title: optionalText,
  subtitle: optionalText,
  description: optionalText,
});
export type PageCard = z.infer<typeof cardSchema>;
export const statSchema = z.object({ value: optionalText, label: optionalText });

const align = z.enum(TEXT_ALIGN);

const imageData = z
  .object({ image, alt: optionalText, caption: optionalText })
  .refine((data) => data.image !== null, { path: ["image"], error: KEY.IMAGE_REQUIRED });

const testimonialData = z.object({
  quote: longText,
  author: optionalText,
  imagePosition: z.enum(IMAGE_POSITION),
  image,
});

function block<TType extends BlockType, TData extends z.ZodType>(type: TType, data: TData) {
  return z.object({
    id: z.string().regex(BLOCK_ID_PATTERN),
    type: z.literal(type),
    /** Sakriven blok vidi samo osoba koja uređuje. */
    isHidden: z.boolean(),
    spacing: z.enum(BLOCK_SPACING),
    data,
  });
}

/** Blokovi koji smiju stajati i u koloni. */
const SIMPLE_BLOCKS = [
  block(BLOCK_TYPE.HEADING, z.object({ text: titleText, align })),
  block(BLOCK_TYPE.SUBHEADING, z.object({ text: titleText, align })),
  block(BLOCK_TYPE.TEXT, z.object({ body: richTextSchema, align })),
  block(BLOCK_TYPE.IMAGE, imageData),
  block(BLOCK_TYPE.VIDEO, z.object({ url: videoUrlSchema, title: optionalText, isAutoplay: z.boolean() })),
  block(
    BLOCK_TYPE.YOUTUBE,
    z.object({ url: youtubeUrlSchema, title: optionalText, isAutoplay: z.boolean(), size: z.enum(VIDEO_SIZE) }),
  ),
  block(
    BLOCK_TYPE.BUTTON,
    z.object({
      label: labelText,
      link: buttonLinkSchema,
      background: color,
      textColor: color,
      radius: z.int().min(BUTTON_RADIUS.MIN).max(BUTTON_RADIUS.MAX),
      isFullWidth: z.boolean(),
      align,
    }),
  ),
  block(BLOCK_TYPE.CARDS, z.object({ title: optionalText, items: itemList(cardSchema) })),
  block(
    BLOCK_TYPE.STATS,
    z.object({
      title: optionalText,
      items: itemList(statSchema),
      background: color,
      valueColor: color,
      isValueBold: z.boolean(),
      isValueItalic: z.boolean(),
      labelColor: color,
      isLabelBold: z.boolean(),
      isLabelItalic: z.boolean(),
      align,
    }),
  ),
  block(
    BLOCK_TYPE.STEPS,
    z.object({
      title: optionalText,
      direction: z.enum(STEPS_DIRECTION),
      items: itemList(z.object({ title: optionalText, date: optionalText, description: optionalText })),
      align,
    }),
  ),
  block(
    BLOCK_TYPE.FAQ,
    z.object({ title: optionalText, items: itemList(z.object({ question: optionalText, answer: optionalText })) }),
  ),
  block(
    BLOCK_TYPE.CHECKLIST,
    z.object({ intro: optionalText, items: itemList(z.object({ text: optionalText })), align }),
  ),
  block(BLOCK_TYPE.TESTIMONIAL, testimonialData),
  block(
    BLOCK_TYPE.BANNER,
    z.object({ text: titleText, icon: iconSchema, color, width: z.enum(BANNER_WIDTH), align }),
  ),
  block(BLOCK_TYPE.ARTICLES, z.object({ title: optionalText, chipColor: color, linkColor: color })),
  // Naziv služi samo da se blok prepozna u uređivanju; stranica prikazuje onaj iz kviza.
  block(BLOCK_TYPE.QUIZ, z.object({ slug: z.string().regex(SLUG_PATTERN, { error: KEY.QUIZ_REQUIRED }), title: z.string().max(QUIZ_TITLE_MAX_LENGTH) })),
] as const;

function blockList<TBlock extends z.ZodType>(item: TBlock) {
  return z.array(item).max(BLOCK_COUNT_MAX, { error: KEY.TOO_MANY_ITEMS });
}

const columnsBlock = block(
  BLOCK_TYPE.COLUMNS,
  z.object({
    columns: z
      .array(z.object({ blocks: blockList(z.discriminatedUnion("type", SIMPLE_BLOCKS)) }))
      .min(COLUMN_COUNT.MIN)
      .max(COLUMN_COUNT.MAX),
  }),
);

export const pageBlockSchema = z.discriminatedUnion("type", [...SIMPLE_BLOCKS, columnsBlock]);
/** Mjesto na stranici u koje se dodaju blokovi. */
export const pageBlocksSchema = blockList(pageBlockSchema);

export type PageBlock = z.infer<typeof pageBlockSchema>;
export type BlockOf<TType extends BlockType> = Extract<PageBlock, { type: TType }>;
export type BlockData = { [TType in BlockType]: BlockOf<TType>["data"] };

type Path = (string | number)[];

export interface FoundBlock {
  block: PageBlock;
  path: Path;
  /** I blok u sakrivenim kolonama je sakriven. */
  isHidden: boolean;
}

/** Oblik je već provjerila shema stranice; ovdje se samo prepoznaje polje. */
function isBlockList(key: string, value: unknown): value is PageBlock[] {
  return key === "blocks" && Array.isArray(value);
}

/** Svi blokovi stranice, i oni u kolonama: svaka stranica ih drži u poljima `blocks`. */
export function collectBlocks(content: unknown, path: Path = [], isParentHidden = false): FoundBlock[] {
  if (Array.isArray(content)) {
    return content.flatMap((item: unknown, index) => collectBlocks(item, [...path, index], isParentHidden));
  }
  if (typeof content !== "object" || content === null) return [];
  return Object.entries(content).flatMap(([key, value]: [string, unknown]) => {
    if (!isBlockList(key, value)) return collectBlocks(value, [...path, key], isParentHidden);
    return value.flatMap((item, index) => {
      const place = [...path, key, index];
      const isHidden = isParentHidden || item.isHidden;
      return [{ block: item, path: place, isHidden }, ...collectBlocks(item.data, [...place, "data"], isHidden)];
    });
  });
}

/** Sadržaj kakav smije vidjeti posjetilac. */
export function withoutHiddenBlocks<TContent>(content: TContent): TContent {
  if (Array.isArray(content)) return content.map((item: unknown) => withoutHiddenBlocks(item)) as TContent;
  if (typeof content !== "object" || content === null) return content;
  const entries = Object.entries(content).map(([key, value]: [string, unknown]) => [
    key,
    withoutHiddenBlocks(isBlockList(key, value) ? value.filter(({ isHidden }) => !isHidden) : value),
  ]);
  return Object.fromEntries(entries) as TContent;
}

/** Slike koje stranica koristi. */
export function collectImageIds(content: unknown): string[] {
  const ids = collectBlocks(content).flatMap(({ block: { type, data } }) =>
    (type === BLOCK_TYPE.IMAGE || type === BLOCK_TYPE.TESTIMONIAL) && data.image ? [data.image.id] : [],
  );
  return [...new Set(ids)];
}

/** Pravila koja važe za cijelu stranicu: id bloka je jedinstven, a dugme vodi na vidljiv blok koji postoji. */
export function checkBlockLinks(content: unknown, context: z.RefinementCtx): void {
  const blocks = collectBlocks(content);
  const ids = new Set(blocks.map(({ block: { id } }) => id));
  if (ids.size !== blocks.length) context.addIssue({ code: "custom", message: KEY.LINK_INVALID });
  const visibleIds = new Set(blocks.filter(({ isHidden }) => !isHidden).map(({ block: { id } }) => id));
  for (const { block: item, path } of blocks) {
    if (item.type !== BLOCK_TYPE.BUTTON) continue;
    const target = linkedBlockId(item.data.link);
    if (target !== null && !visibleIds.has(target)) {
      context.addIssue({ code: "custom", path: [...path, "data", "link"], message: KEY.LINK_TARGET_MISSING });
    }
  }
}
