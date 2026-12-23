import { Mark } from "@tiptap/react";
import { TEXT_SIZE, type TextSize } from "@shared/constants/pageBlock.const";
import { TEXT_STYLE_MARK } from "@shared/validation/richText.schema";
import { HEX_COLOR_PATTERN } from "@shared/validation/text";
import { TEXT_SIZE_VALUE } from "../content/contentStyles";

const COLOR_ATTRIBUTE = "data-text-color";
const SIZE_ATTRIBUTE = "data-text-size";

function readColor(element: HTMLElement): string | null {
  const color = element.getAttribute(COLOR_ATTRIBUTE) ?? "";
  return HEX_COLOR_PATTERN.test(color) ? color : null;
}

function readSize(element: HTMLElement): TextSize | null {
  return Object.values(TEXT_SIZE).find((size) => size === element.getAttribute(SIZE_ATTRIBUTE)) ?? null;
}

/** Boja i veličina teksta. Stil zalijepljen iz drugog programa se ne preuzima, samo naš. */
export const TextStyleMark = Mark.create({
  name: TEXT_STYLE_MARK,
  addAttributes: () => ({
    color: { default: null, parseHTML: readColor },
    size: { default: null, parseHTML: readSize },
  }),
  parseHTML: () => [{ tag: `span[${COLOR_ATTRIBUTE}]` }, { tag: `span[${SIZE_ATTRIBUTE}]` }],
  renderHTML: ({ mark }) => {
    const color: string | null = mark.attrs.color;
    const size: TextSize | null = mark.attrs.size;
    const style = [color && `color: ${color}`, size && `font-size: ${TEXT_SIZE_VALUE[size]}`].filter(Boolean).join("; ");
    return [
      "span",
      { style, ...(color && { [COLOR_ATTRIBUTE]: color }), ...(size && { [SIZE_ATTRIBUTE]: size }) },
      0,
    ];
  },
});
