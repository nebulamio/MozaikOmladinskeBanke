import sanitizeHtml from "sanitize-html";
import { emailLinkSchema } from "@shared/validation/contentLink";
import { TEMPLATE_HTML_ATTRIBUTES, TEMPLATE_HTML_TAGS } from "@shared/constants/notification.const";

/** Stil koji bi pri otvaranju emaila učitao nešto s tuđe adrese; `\\` jer se `url` u CSS-u može napisati i tako. */
const LOADING_STYLE = /url\s*\(|image-set|@import|\\/i;

/** Ostaje samo HTML koji dozvoljava i stari editor; skripte i slike se brišu. */
export function sanitizeTemplateHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [...TEMPLATE_HTML_TAGS],
    allowedAttributes: { "*": [...TEMPLATE_HTML_ATTRIBUTES] },
    // Stil ostaje znak po znak, inače bi se stari izgled prepisao.
    parseStyleAttributes: false,
    transformTags: {
      "*": (tagName, { style, href, ...attribs }) => ({
        tagName,
        attribs: {
          ...(href !== undefined && emailLinkSchema.safeParse(href).success && { href }),
          ...(style !== undefined && !LOADING_STYLE.test(style) && { style }),
          ...attribs,
        },
      }),
    },
  });
}
