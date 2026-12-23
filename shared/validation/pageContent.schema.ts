import { z } from "zod";
import { ErrorKey } from "../constants/errorKeys.const";
import {
  LANDING_CARD_COUNT,
  PAGE_TEXT_MAX_LENGTH,
  PUBLIC_PAGE,
  UNSAVED_PAGE_VERSION,
  type PublicPageKey,
} from "../constants/publicPage.const";
import { cleanText, requiredText } from "./text";

const KEY = ErrorKey.VALIDATION;
const webLinkSchema = z.url({ protocol: /^https$/ });

/** Adresa u aplikaciji. `//` i `/\` browser čita kao drugu stranicu, pa nisu dozvoljeni. */
export function isInternalLink(link: string): boolean {
  return /^\/(?![/\\])/.test(link);
}

function isWebLink(link: string): boolean {
  return webLinkSchema.safeParse(link).success;
}

const label = requiredText(KEY.TEXT_REQUIRED, KEY.TEXT_TOO_LONG, PAGE_TEXT_MAX_LENGTH.LABEL);
const title = requiredText(KEY.TEXT_REQUIRED, KEY.TEXT_TOO_LONG, PAGE_TEXT_MAX_LENGTH.TITLE);
/** Smije ostati prazan; tada se na stranici ne prikazuje. */
const description = z.string().overwrite(cleanText).max(PAGE_TEXT_MAX_LENGTH.DESCRIPTION, { error: KEY.TEXT_TOO_LONG });

const button = z.object({
  label,
  link: z
    .string()
    .overwrite(cleanText)
    .max(PAGE_TEXT_MAX_LENGTH.LINK, { error: KEY.TEXT_TOO_LONG })
    .refine((link) => isInternalLink(link) || isWebLink(link), { error: KEY.LINK_INVALID }),
});

const section = z.object({
  title,
  description,
  cards: z.array(z.object({ title, description })).length(LANDING_CARD_COUNT),
});

const landingContentSchema = z.object({
  hero: z.object({
    title,
    subtitle: description,
    button,
    statsTitle: description,
    stats: z.array(z.object({ value: label, label: title })).length(LANDING_CARD_COUNT),
  }),
  why: section,
  how: section,
  what: section,
  callToAction: z.object({ title, description, button }),
});

/**
 * Oblik sadržaja svake stranice; isti za bazu, server i editor.
 * Novo polje mora imati `.default(…)`, jer se ovom shemom čita i ranije sačuvan sadržaj.
 */
export const PAGE_CONTENT_SCHEMA = {
  [PUBLIC_PAGE.LANDING]: landingContentSchema,
} satisfies Record<PublicPageKey, z.ZodType>;

export type PageContentMap = { [Key in PublicPageKey]: z.infer<(typeof PAGE_CONTENT_SCHEMA)[Key]> };
export type LandingContent = PageContentMap[typeof PUBLIC_PAGE.LANDING];

export const pageParamsSchema = z.object({ key: z.enum(PUBLIC_PAGE) });
/** Verzija od koje je uređivanje krenulo; u bazi je `integer`. */
export const pageVersionSchema = z.object({ version: z.int32().min(UNSAVED_PAGE_VERSION) });
