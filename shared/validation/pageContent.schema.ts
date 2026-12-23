import { z } from "zod";
import { PUBLIC_PAGE, UNSAVED_PAGE_VERSION, type PublicPageKey } from "../constants/publicPage.const";
import { textLinkSchema } from "./contentLink";
import { cardSchema, checkBlockLinks, itemList, labelText, optionalText, pageBlocksSchema, statSchema, titleText } from "./pageBlock.schema";

const button = z.object({ label: labelText, link: textLinkSchema });

const section = z.object({
  title: titleText,
  description: optionalText,
  cards: itemList(cardSchema),
  blocks: pageBlocksSchema,
});

const landingContentSchema = z
  .object({
    hero: z.object({
      title: titleText,
      subtitle: optionalText,
      button,
      statsTitle: optionalText,
      stats: itemList(statSchema),
      blocks: pageBlocksSchema,
    }),
    why: section,
    how: section,
    what: section,
    callToAction: z.object({ title: titleText, description: optionalText, button }),
  })
  .superRefine(checkBlockLinks);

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
