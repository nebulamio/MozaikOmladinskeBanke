import { z } from "zod";
import { ErrorKey } from "../constants/errorKeys.const";
import { LIST_DEPTH_MAX, TEXT_ALIGN, TEXT_SIZE } from "../constants/pageBlock.const";
import { PAGE_TEXT_MAX_LENGTH } from "../constants/publicPage.const";
import { textLinkSchema } from "./contentLink";
import { cleanCharacters, HEX_COLOR_PATTERN } from "./text";

/** Boja i veličina izabranog teksta. */
export const TEXT_STYLE_MARK = "textStyle";

/**
 * Formatiran tekst se čuva kao stablo (oblik editora Tiptap), nikad kao HTML: prolazi samo ono što je ovdje
 * nabrojano, pa u sadržaj ne može ući skripta ni strani stil.
 */
const mark = z.discriminatedUnion("type", [
  z.object({ type: z.enum(["bold", "italic", "underline", "strike"]) }),
  z.object({
    type: z.literal(TEXT_STYLE_MARK),
    attrs: z.object({ color: z.string().regex(HEX_COLOR_PATTERN).nullable(), size: z.enum(TEXT_SIZE).nullable() }),
  }),
  z.object({ type: z.literal("link"), attrs: z.object({ href: textLinkSchema }) }),
]);
export type RichTextMark = z.infer<typeof mark>;

const inline = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("text"),
    text: z.string().max(PAGE_TEXT_MAX_LENGTH.RICH_TEXT).overwrite(cleanCharacters),
    marks: z.array(mark).max(6).optional(),
  }),
  z.object({ type: z.literal("hardBreak") }),
]);
export type RichTextInline = z.infer<typeof inline>;

const inlineContent = z
  .array(inline)
  // Editor ne prihvata prazan komad teksta.
  .overwrite((nodes) => nodes.filter((node) => node.type !== "text" || node.text !== ""))
  .optional();
/** `null` = poravnanje cijelog bloka. */
const textAlign = z.enum(TEXT_ALIGN).nullable().default(null);
const paragraph = z.object({
  type: z.literal("paragraph"),
  attrs: z.object({ textAlign }).default({ textAlign: null }),
  content: inlineContent,
});
const heading = z.object({
  type: z.literal("heading"),
  attrs: z.object({ level: z.literal(3), textAlign }),
  content: inlineContent,
});

type Paragraph = z.infer<typeof paragraph>;
export interface RichTextList {
  type: "bulletList" | "orderedList";
  content: { type: "listItem"; content: (Paragraph | RichTextList)[] }[];
}
export type RichTextNode = Paragraph | z.infer<typeof heading> | RichTextList;

/** Dubina je ograničena samim oblikom sheme. */
function listSchema(depth: number): z.ZodType<RichTextList> {
  const itemContent = depth > 1 ? z.union([paragraph, listSchema(depth - 1)]) : paragraph;
  return z.object({
    type: z.enum(["bulletList", "orderedList"]),
    content: z.array(z.object({ type: z.literal("listItem"), content: z.array(itemContent).min(1) })).min(1),
  });
}

/** Tekst bez oblikovanja; služi za provjeru dužine i praznog polja. */
export function plainText(nodes: readonly (RichTextNode | RichTextInline | RichTextList["content"][number])[]): string {
  return nodes
    .map((node) => {
      if (node.type === "text") return node.text;
      return "content" in node && node.content ? plainText(node.content) : " ";
    })
    .join("");
}

const document = z.object({
  type: z.literal("doc"),
  content: z.array(z.union([paragraph, heading, listSchema(LIST_DEPTH_MAX)])),
});
type RichTextDocument = z.infer<typeof document>;

export const isRichTextEmpty = ({ content }: RichTextDocument): boolean => plainText(content).trim() === "";
const isWithinLimit = ({ content }: RichTextDocument) => plainText(content).length <= PAGE_TEXT_MAX_LENGTH.RICH_TEXT;

export const richTextSchema = document
  .refine((value) => !isRichTextEmpty(value), { error: ErrorKey.VALIDATION.TEXT_REQUIRED })
  .refine(isWithinLimit, { error: ErrorKey.VALIDATION.TEXT_TOO_LONG });
/** Smije ostati prazan; tada se na stranici ne prikazuje. */
export const optionalRichTextSchema = document.refine(isWithinLimit, { error: ErrorKey.VALIDATION.TEXT_TOO_LONG });
export type RichText = z.infer<typeof richTextSchema>;

export const EMPTY_RICH_TEXT: RichText = { type: "doc", content: [{ type: "paragraph", attrs: { textAlign: null } }] };
