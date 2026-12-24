import { z } from "zod";
import { ErrorKey } from "../constants/errorKeys.const";
import { PAGE_TEXT_MAX_LENGTH } from "../constants/publicPage.const";
import { checkBlockLinks, collectImageIds, optionalTextUpTo, pageBlocksSchema, pageImageSchema } from "./pageBlock.schema";
import { pageVersionSchema } from "./pageContent.schema";
import { EMPTY_PAGE_SEO, pageSeoSchema } from "./pageSeo.schema";
import { EMPTY_RICH_TEXT, optionalRichTextSchema } from "./richText.schema";

const image = pageImageSchema.nullable();
const shortText = optionalTextUpTo(PAGE_TEXT_MAX_LENGTH.LABEL);
/** Prazna vrijednost ili opis: prikazuje se podatak poziva (budžet, broj banaka, godine). */
const stat = z.object({ value: shortText, label: shortText });

/** Traka na dnu stranice, npr. logotipi partnera; širi ekran bez svoje slike koristi sliku za računar. */
const footer = z
  .object({ desktopImage: image, tabletImage: image, mobileImage: image, text: optionalRichTextSchema })
  .refine((value) => value.desktopImage !== null || (value.tabletImage === null && value.mobileImage === null), {
    path: ["desktopImage"],
    error: ErrorKey.VALIDATION.IMAGE_REQUIRED,
  });

/**
 * Dio stranice poziva koji se uređuje na samoj stranici; naslov, opis, datumi i banke dolaze iz poziva.
 * Novo polje mora imati `.default(…)`, jer se ovom shemom čita i ranije sačuvan sadržaj.
 */
export const callPageSchema = z
  .object({
    seo: pageSeoSchema.default(EMPTY_PAGE_SEO),
    /** Tekst dugmeta za prijavu; prazno = zadani tekst. */
    buttonLabel: shortText,
    hasStats: z.boolean(),
    stats: z.tuple([stat, stat, stat]),
    blocks: pageBlocksSchema,
    /** Dio „Trebaš pomoć?“. */
    hasHelp: z.boolean(),
    footer,
  })
  .superRefine(checkBlockLinks);
export type CallPageContent = z.infer<typeof callPageSchema>;

/** Stranica poziva koju još niko nije uređivao. */
export const EMPTY_CALL_PAGE: CallPageContent = {
  seo: EMPTY_PAGE_SEO,
  buttonLabel: "",
  hasStats: true,
  stats: [
    { value: "", label: "" },
    { value: "", label: "" },
    { value: "", label: "" },
  ],
  blocks: [],
  hasHelp: true,
  footer: { desktopImage: null, tabletImage: null, mobileImage: null, text: EMPTY_RICH_TEXT },
};

/** Sve slike stranice: iz blokova, iz trake na dnu i ona za društvene mreže. */
export function collectCallPageImageIds({ seo, footer: bar, blocks }: CallPageContent): string[] {
  const own = [seo.image, bar.desktopImage, bar.tabletImage, bar.mobileImage].flatMap((item) => (item ? [item.id] : []));
  return [...new Set([...collectImageIds({ blocks }), ...own])];
}

export const callPageUpdateSchema = pageVersionSchema.extend({ content: callPageSchema });
export type CallPageUpdate = z.infer<typeof callPageUpdateSchema>;
