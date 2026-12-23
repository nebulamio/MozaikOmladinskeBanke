import { Extension, Mark, mergeAttributes, Node } from "@tiptap/react";
import { Bold } from "@tiptap/extension-bold";
import { Italic } from "@tiptap/extension-italic";
import { Strike } from "@tiptap/extension-strike";
import TextAlign from "@tiptap/extension-text-align";
import { Underline } from "@tiptap/extension-underline";
import StarterKit from "@tiptap/starter-kit";
import { TEXT_ALIGN, TEXT_SIZE, type TextSize } from "@shared/constants/pageBlock.const";
import { emailLinkSchema } from "@shared/validation/contentLink";
import { TEXT_STYLE_MARK } from "@shared/validation/richText.schema";
import { joinStyle, readProperty, withoutProperties } from "./inlineStyle";

export const VARIABLE_ATTRIBUTE = "data-variable";
export const VARIABLE_NODE = "variable";

/** Emailu trebaju pikseli: `rem` neki programi za poštu ne poznaju. */
const EMAIL_TEXT_SIZE: Record<TextSize, string> = {
  [TEXT_SIZE.SMALL]: "13px",
  [TEXT_SIZE.MEDIUM]: "18px",
  [TEXT_SIZE.LARGE]: "24px",
  [TEXT_SIZE.XL]: "32px",
};

/** Veličina iz izbora; druge ostaju u tekstu kakve jesu. */
function chosenSize(element: HTMLElement): TextSize | null {
  const value = readProperty(element.getAttribute("style"), "font-size");
  return Object.values(TEXT_SIZE).find((size) => EMAIL_TEXT_SIZE[size] === value) ?? null;
}

const BLOCK_TAGS = "p, div, ul, ol";
const hasBlocks = (element: HTMLElement) => [...element.children].some((child) => child.matches(BLOCK_TAGS));

/** Okvir s drugim blokovima, npr. obojena kutija s kodom. */
const BoxBlock = Node.create({
  name: "boxBlock",
  group: "block",
  content: "block+",
  defining: true,
  parseHTML: () => [{ tag: "div", getAttrs: (element) => hasBlocks(element) && null }],
  renderHTML: ({ HTMLAttributes }) => ["div", HTMLAttributes, 0],
});

/** `<div>` samo s tekstom; prazan je linija. */
const BoxLine = Node.create({
  name: "boxLine",
  group: "block",
  content: "inline*",
  parseHTML: () => [{ tag: "div", getAttrs: (element) => !hasBlocks(element) && null }],
  renderHTML: ({ HTMLAttributes }) => ["div", HTMLAttributes, 0],
});

const ALIGNED_BLOCKS = ["paragraph", "boxLine"];
const OTHER_BLOCKS = ["boxBlock", "bulletList", "orderedList", "listItem"];

/** Izgled blokova iz starih šablona ostaje znak po znak. */
const KeptStyle = Extension.create({
  name: "keptStyle",
  addGlobalAttributes: () => [
    {
      types: ALIGNED_BLOCKS,
      attributes: {
        // Poravnanje vodi `TextAlign`, pa ne smije ostati i ovdje.
        style: { default: null, parseHTML: (element) => withoutProperties(element.getAttribute("style"), ["text-align"]) },
      },
    },
    {
      types: OTHER_BLOCKS,
      attributes: { style: { default: null, parseHTML: (element) => element.getAttribute("style") } },
    },
  ],
});

/** Boja i veličina teksta. Ime i atributi su isti kao na javnim stranicama, pa radi ista traka s dugmadima. */
const EmailTextStyle = Mark.create({
  name: TEXT_STYLE_MARK,
  addAttributes: () => ({
    color: { default: null, parseHTML: (element) => readProperty(element.getAttribute("style"), "color") },
    size: { default: null, parseHTML: chosenSize },
    /** Sve ostalo, i veličina koje nema u izboru. */
    rest: {
      default: null,
      parseHTML: (element) =>
        withoutProperties(element.getAttribute("style"), chosenSize(element) ? ["color", "font-size"] : ["color"]),
    },
  }),
  parseHTML: () => [{ tag: "span[style]" }],
  renderHTML: ({ mark }) => {
    const color: string | null = mark.attrs.color;
    const size: TextSize | null = mark.attrs.size;
    const rest: string | null = mark.attrs.rest;
    const kept = size ? withoutProperties(rest, ["font-size"]) : rest;
    const own = joinStyle([
      ...(color ? [["color", color] as const] : []),
      ...(size ? [["font-size", EMAIL_TEXT_SIZE[size]] as const] : []),
    ]);
    return ["span", { style: [kept?.replace(/;\s*$/, ""), own].filter(Boolean).join("; ") || null }, 0];
  },
});

/** Podatak koji upisuje sistem: jedan zaključan znak, pa se ne može prelomiti ni prepraviti. */
const variableNode = (labelOf: (key: string) => string) =>
  Node.create({
    name: VARIABLE_NODE,
    group: "inline",
    inline: true,
    atom: true,
    addAttributes: () => ({
      key: {
        default: "",
        parseHTML: (element) => element.getAttribute(VARIABLE_ATTRIBUTE),
        renderHTML: ({ key }) => ({ [VARIABLE_ATTRIBUTE]: key }),
      },
    }),
    parseHTML: () => [{ tag: `span[${VARIABLE_ATTRIBUTE}]`, priority: 100 }],
    renderHTML: ({ node, HTMLAttributes }) => [
      "span",
      mergeAttributes(HTMLAttributes, { class: "rounded-md bg-surface px-1 text-brand-strong" }),
      labelOf(String(node.attrs.key)),
    ],
  });

/** Samo ono što prima `TEMPLATE_HTML_TAGS`. */
export function templateExtensions(labelOf: (key: string) => string) {
  return [
    StarterKit.configure({
      blockquote: false,
      code: false,
      codeBlock: false,
      heading: false,
      horizontalRule: false,
      trailingNode: false,
      bold: false,
      italic: false,
      strike: false,
      underline: false,
      link: { openOnClick: false, isAllowedUri: (uri) => emailLinkSchema.safeParse(uri).success },
    }),
    // Zadana pravila čitaju i `font-weight` s pasusa, pa bi podebljan pasus dobio i oznaku koju tekst nema.
    Bold.extend({ parseHTML: () => [{ tag: "strong" }, { tag: "b" }] }),
    Italic.extend({ parseHTML: () => [{ tag: "em" }, { tag: "i" }] }),
    Underline.extend({ parseHTML: () => [{ tag: "u" }] }),
    Strike.extend({ parseHTML: () => [{ tag: "s" }, { tag: "strike" }] }),
    TextAlign.configure({ types: ALIGNED_BLOCKS, alignments: Object.values(TEXT_ALIGN) }),
    BoxBlock,
    BoxLine,
    KeptStyle,
    EmailTextStyle,
    variableNode(labelOf),
  ];
}
