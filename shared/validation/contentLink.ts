import { z } from "zod";
import { ErrorKey } from "../constants/errorKeys.const";
import { PAGE_TEXT_MAX_LENGTH } from "../constants/publicPage.const";
import { cleanText } from "./text";

const KEY = ErrorKey.VALIDATION;
const webAddress = z.url({ protocol: /^https?$/ });

/** Id bloka je i cilj linka na istoj stranici, pa smije imati samo ove znakove. */
export const BLOCK_ID_PATTERN = /^[a-z0-9-]{1,40}$/;

/** Adresa u aplikaciji. `//` i `/\` browser čita kao drugu stranicu, pa nisu dozvoljeni. */
export function isInternalLink(link: string): boolean {
  return /^\/(?![/\\])/.test(link);
}

export function isWebLink(link: string): boolean {
  return webAddress.safeParse(link).success;
}

/** Id bloka na koji link skrola, ili `null` ako link vodi drugdje. */
export function linkedBlockId(link: string): string | null {
  return link.startsWith("#") ? link.slice(1) : null;
}

function isContactLink(link: string): boolean {
  return /^mailto:[^\s@?]+@[^\s@?]+$/.test(link) || /^tel:\+?[\d-]{3,20}$/.test(link);
}

const anyLink = z.string().overwrite(cleanText).max(PAGE_TEXT_MAX_LENGTH.LINK, { error: KEY.TEXT_TOO_LONG });

/** Link u tekstu: adresa u aplikaciji, `https` ili `http`, email ili telefon. */
export const textLinkSchema = anyLink.refine(
  (link) => isInternalLink(link) || isWebLink(link) || isContactLink(link),
  { error: KEY.LINK_INVALID },
);

/** Link u emailu mora biti puna adresa: `/prijava` kod primaoca ne vodi nigdje. */
export const emailLinkSchema = anyLink.refine((link) => isWebLink(link) || isContactLink(link), {
  error: KEY.EMAIL_LINK_INVALID,
});

/** Dugme smije voditi i na drugi blok iste stranice (`#id`). */
export const buttonLinkSchema = anyLink.refine(
  (link) => textLinkSchema.safeParse(link).success || BLOCK_ID_PATTERN.test(linkedBlockId(link) ?? ""),
  { error: KEY.LINK_INVALID },
);

/** Dijelovi `https` adrese; `shared` nema `URL`, jer ga dijele server i browser. */
function splitWebLink(link: string): { host: string; path: string; query: string } | null {
  const [, host, path = "", query = ""] = /^https:\/\/([^/?#]+)([^?#]*)\??([^#]*)/i.exec(link) ?? [];
  return isWebLink(link) && host ? { host: host.toLowerCase(), path, query } : null;
}

/** Video po adresi: MP4 ili WebM preko `https`. */
export const videoUrlSchema = anyLink.refine((url) => /\.(mp4|webm)$/i.test(splitWebLink(url)?.path ?? ""), {
  error: KEY.VIDEO_URL_INVALID,
});

const YOUTUBE_HOSTS: ReadonlySet<string> = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"]);
const YOUTUBE_ID = /^[\w-]{11}$/;

/** Oblici: `watch?v=`, `youtu.be/`, `embed/`, `live/` i `shorts/` (uspravan video). */
export function parseYoutubeUrl(link: string): { videoId: string; isVertical: boolean } | null {
  const parts = splitWebLink(link);
  if (!parts || !YOUTUBE_HOSTS.has(parts.host)) return null;
  const [first = "", second = ""] = parts.path.split("/").filter(Boolean);
  const isPath = first === "shorts" || first === "embed" || first === "live";
  const videoId = parts.host === "youtu.be" ? first : isPath ? second : (/(?:^|&)v=([^&]*)/.exec(parts.query)?.[1] ?? "");
  return YOUTUBE_ID.test(videoId) ? { videoId, isVertical: first === "shorts" } : null;
}

export const youtubeUrlSchema = anyLink.refine((url) => parseYoutubeUrl(url) !== null, {
  error: KEY.YOUTUBE_URL_INVALID,
});
