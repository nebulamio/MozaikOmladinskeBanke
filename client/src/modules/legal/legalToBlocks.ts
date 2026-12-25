import { BLOCK_TYPE, TEXT_ALIGN, type TextAlign } from "@shared/constants/pageBlock.const";
import type { PageBlock, PageCard } from "@shared/validation/pageBlock.schema";
import type { BlockPageContent, InitialContent } from "@shared/validation/pageContent.schema";
import type { RichTextInline, RichTextNode } from "@shared/validation/richText.schema";
import { LEGAL_BLOCK, type LegalBlock, type LegalDocument, type LegalText } from "../../i18n/legalDocument";
import { BLOCK_DEFAULTS } from "../public-pages/content/blockDefaults.const";

const NO_ALIGN = { textAlign: null };

function toInline({ label, text, link }: LegalText): RichTextInline[] {
  const parts: RichTextInline[] = [];
  if (label) parts.push({ type: "text", text: `${label} `, marks: [{ type: "bold" }] });
  if (text) parts.push({ type: "text", text });
  if (text && link) parts.push({ type: "text", text: " " });
  if (link) parts.push({ type: "text", text: link.text, marks: [{ type: "link", attrs: { href: link.href } }] });
  return parts;
}

const toParagraph = (text: LegalText) => ({ type: "paragraph" as const, attrs: NO_ALIGN, content: toInline(text) });

function toNode(block: LegalBlock): RichTextNode {
  switch (block.kind) {
    case LEGAL_BLOCK.SUBHEADING:
      return { type: "heading", attrs: { level: 3, ...NO_ALIGN }, content: [{ type: "text", text: block.text }] };
    case LEGAL_BLOCK.PARAGRAPH:
      return toParagraph(block.content);
    case LEGAL_BLOCK.LIST:
      return {
        type: "bulletList",
        content: block.items.map((item) => ({ type: "listItem", content: [toParagraph(item)] })),
      };
    default:
      return block satisfies never;
  }
}

export const toTitleBlock = (id: string, text: string): PageBlock => ({
  ...BLOCK_DEFAULTS,
  id,
  type: BLOCK_TYPE.HEADING,
  data: { text, align: TEXT_ALIGN.LEFT },
});

export const toSubheadingBlock = (id: string, text: string): PageBlock => ({
  ...BLOCK_DEFAULTS,
  id,
  type: BLOCK_TYPE.SUBHEADING,
  data: { text, align: TEXT_ALIGN.LEFT },
});

export const toTextBlock = (id: string, blocks: LegalBlock[], align: TextAlign = TEXT_ALIGN.LEFT): PageBlock => ({
  ...BLOCK_DEFAULTS,
  id,
  type: BLOCK_TYPE.TEXT,
  data: { body: { type: "doc", content: blocks.map(toNode) }, align },
});

export const toCardsBlock = (id: string, items: PageCard[]): PageBlock => ({
  ...BLOCK_DEFAULTS,
  id,
  type: BLOCK_TYPE.CARDS,
  data: { title: "", items },
});

export const paragraph = (text: string): LegalBlock => ({ kind: LEGAL_BLOCK.PARAGRAPH, content: { text } });

/** Pravni tekst iz kataloga kao blokovi stranice; važi dok ga neko u editoru ne izmijeni. */
export function legalToBlocks({ title, effectiveDate, sections, closing }: LegalDocument): InitialContent<BlockPageContent> {
  return {
    blocks: [
      toTitleBlock("title", title),
      toTextBlock("effective-date", [paragraph(effectiveDate)]),
      ...sections.flatMap(({ heading, blocks }, index): PageBlock[] => [
        toSubheadingBlock(`section-${index + 1}`, heading),
        toTextBlock(`section-${index + 1}-text`, blocks),
      ]),
      ...(closing ? [toTextBlock("closing", [paragraph(closing)], TEXT_ALIGN.CENTER)] : []),
    ],
  };
}
