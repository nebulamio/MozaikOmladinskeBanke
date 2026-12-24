import { z } from "zod";
import { PAGE_TEXT_MAX_LENGTH } from "../constants/publicPage.const";
import { optionalTextUpTo, pageImageSchema } from "./pageBlock.schema";

/** Kako stranica izgleda u pretraživaču i kad se link podijeli. Nijedno polje nije obavezno. */
export const pageSeoSchema = z.object({
  title: optionalTextUpTo(PAGE_TEXT_MAX_LENGTH.SEO_TITLE),
  description: optionalTextUpTo(PAGE_TEXT_MAX_LENGTH.SEO_DESCRIPTION),
  /** Prazno = isto kao za pretraživače. */
  socialTitle: optionalTextUpTo(PAGE_TEXT_MAX_LENGTH.SEO_TITLE),
  socialDescription: optionalTextUpTo(PAGE_TEXT_MAX_LENGTH.SOCIAL_DESCRIPTION),
  image: pageImageSchema.nullable(),
});
export type PageSeo = z.infer<typeof pageSeoSchema>;

export const EMPTY_PAGE_SEO: PageSeo = { title: "", description: "", socialTitle: "", socialDescription: "", image: null };
