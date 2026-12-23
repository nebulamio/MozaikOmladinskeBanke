import { BLOCK_SPACING, BLOCK_TYPE, TEXT_ALIGN, type TextAlign } from "@shared/constants/pageBlock.const";
import type { PageBlock } from "@shared/validation/pageBlock.schema";
import type { BlockPageContent } from "@shared/validation/pageContent.schema";
import type { RichTextInline, RichTextNode } from "@shared/validation/richText.schema";
import { LEGAL_BLOCK, type LegalBlock, type LegalDocument, type LegalText } from "../../i18n/legalDocument";

const LOOK = { isHidden: false, spacing: BLOCK_SPACING.NONE } as const;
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

const toTextBlock = (id: string, content: RichTextNode[], align: TextAlign = TEXT_ALIGN.LEFT): PageBlock => ({
  ...LOOK,
  id,
  type: BLOCK_TYPE.TEXT,
  data: { body: { type: "doc", content }, align },
});

/** Pravni tekst iz kataloga kao blokovi stranice; važi dok ga neko u editoru ne izmijeni. */
export function legalToBlocks({ title, effectiveDate, sections, closing }: LegalDocument): BlockPageContent {
  return {
    blocks: [
      { ...LOOK, id: "title", type: BLOCK_TYPE.HEADING, data: { text: title, align: TEXT_ALIGN.LEFT } },
      toTextBlock("effective-date", [toParagraph({ text: effectiveDate })]),
      ...sections.flatMap(({ heading, blocks }, index): PageBlock[] => [
        {
          ...LOOK,
          id: `section-${index + 1}`,
          type: BLOCK_TYPE.SUBHEADING,
          data: { text: heading, align: TEXT_ALIGN.LEFT },
        },
        toTextBlock(`section-${index + 1}-text`, blocks.map(toNode)),
      ]),
      ...(closing ? [toTextBlock("closing", [toParagraph({ text: closing })], TEXT_ALIGN.CENTER)] : []),
    ],
  };
}
