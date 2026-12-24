import { NOTIFICATION_VARIABLE_PATTERN } from "@shared/constants/notification.const";
import { VARIABLE_ATTRIBUTE } from "./templateExtensions";

/** Veličine starog editora (`<font size>`) u pikselima. */
const FONT_SIZES: Readonly<Record<string, string>> = {
  "1": "10px", "2": "13px", "3": "16px", "4": "18px", "5": "24px", "6": "32px", "7": "48px",
};

const parseHtml = (html: string) => new DOMParser().parseFromString(html, "text/html");

function addStyle(element: Element, declaration: string): void {
  const style = element.getAttribute("style")?.replace(/;\s*$/, "");
  element.setAttribute("style", style ? `${style}; ${declaration}` : declaration);
}

/** `{{kod}}` u tekstu postaje jedan zaključan znak, a zastarjele oznake dobijaju današnji oblik. */
export function toEditorHtml(html: string): string {
  const document = parseHtml(html);
  const { body } = document;

  for (const font of body.querySelectorAll("font")) {
    const span = document.createElement("span");
    const style = font.getAttribute("style");
    if (style) span.setAttribute("style", style);
    const color = font.getAttribute("color");
    const size = FONT_SIZES[font.getAttribute("size") ?? ""];
    if (color) addStyle(span, `color: ${color}`);
    if (size) addStyle(span, `font-size: ${size}`);
    span.append(...font.childNodes);
    font.replaceWith(span);
  }
  for (const element of body.querySelectorAll("[align]")) {
    addStyle(element, `text-align: ${element.getAttribute("align")}`);
    element.removeAttribute("align");
  }

  const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  // Prvo se skupe, jer se stablo ispod mijenja.
  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  for (const text of texts) {
    const parts = text.data.split(NOTIFICATION_VARIABLE_PATTERN);
    if (parts.length === 1) continue;
    // `split` s grupom vraća naizmjenično tekst i ključ varijable.
    text.replaceWith(
      ...parts.map((part, index) => {
        if (index % 2 === 0) return part;
        const variable = document.createElement("span");
        variable.setAttribute(VARIABLE_ATTRIBUTE, part);
        return variable;
      }),
    );
  }
  return body.innerHTML;
}

/** Obrnuto od `toEditorHtml`: oblik koji se čuva i šalje. */
export function fromEditorHtml(html: string): string {
  const { body } = parseHtml(html);
  for (const variable of body.querySelectorAll(`[${VARIABLE_ATTRIBUTE}]`)) {
    variable.replaceWith(`{{${variable.getAttribute(VARIABLE_ATTRIBUTE)}}}`);
  }
  // Editor u stavku liste uvijek stavi pasus, a on bi u emailu dodao razmak.
  for (const paragraph of body.querySelectorAll("li > p:first-child")) {
    if (paragraph.attributes.length === 0) paragraph.replaceWith(...paragraph.childNodes);
  }
  return body.innerHTML;
}

/** Tekst iz drugog programa dolazi bez njegovog izgleda; iz ovog editora ostaje kakav je. */
export function cleanPastedHtml(html: string): string {
  const { body } = parseHtml(html);
  if (body.querySelector("[data-pm-slice]")) return html;
  for (const element of body.querySelectorAll("[style]")) element.removeAttribute("style");
  return toEditorHtml(body.innerHTML);
}
