import { z } from "zod";
import {
  ARTICLE_CATEGORIES_MAX,
  ARTICLE_CATEGORY_DESCRIPTION_MAX_LENGTH,
  ARTICLE_CATEGORY_NAME_MAX_LENGTH,
  ARTICLE_CATEGORY_SORT_ORDER,
  ARTICLE_SHORT_DESCRIPTION_MAX_LENGTH,
  ARTICLE_STATUS,
  ARTICLE_TITLE_MAX_LENGTH,
} from "../constants/article.const";
import { ErrorKey } from "../constants/errorKeys.const";
import { versionSchema } from "./bank.schema";
import { bodyIdSchema } from "./list.schema";
import { parseNumber } from "./number";
import { iconSchema, pageImageSchema } from "./pageBlock.schema";
import { blockPageSchema, pageVersionSchema } from "./pageContent.schema";
import { slugSchema } from "./slug.schema";
import { cleanMultilineText, optionalText, requiredText } from "./text";

const KEY = ErrorKey.VALIDATION;

const status = z.enum(ARTICLE_STATUS, { error: KEY.ARTICLE_STATUS_REQUIRED });

export const articleSchema = z.object({
  title: requiredText(KEY.ARTICLE_TITLE_REQUIRED, KEY.TEXT_TOO_LONG, ARTICLE_TITLE_MAX_LENGTH),
  slug: slugSchema,
  shortDescription: optionalText(ARTICLE_SHORT_DESCRIPTION_MAX_LENGTH, cleanMultilineText),
  status,
  image: pageImageSchema.nullable(),
  /** Članak bez kategorije je dozvoljen; tada ga blok „Kategorije i članci“ ne prikazuje. */
  categoryIds: z
    .array(bodyIdSchema)
    .max(ARTICLE_CATEGORIES_MAX, { error: KEY.TOO_MANY_ITEMS })
    .transform((ids) => [...new Set(ids)]),
});
export type ArticleInput = z.infer<typeof articleSchema>;
export type ArticleFormValues = z.input<typeof articleSchema>;

export const articleUpdateSchema = articleSchema.extend({ version: versionSchema });
export type ArticleUpdate = z.infer<typeof articleUpdateSchema>;

/** Tekst članka ima svoju verziju, odvojenu od podataka iz forme. */
export const articlePageUpdateSchema = pageVersionSchema.extend({ content: blockPageSchema });
export type ArticlePageUpdate = z.infer<typeof articlePageUpdateSchema>;

const WHOLE_NUMBER_PATTERN = /^-?\d+$/;
const { MIN, MAX, DEFAULT } = ARTICLE_CATEGORY_SORT_ORDER;

export const articleCategorySchema = z.object({
  name: requiredText(KEY.ARTICLE_CATEGORY_NAME_REQUIRED, KEY.TEXT_TOO_LONG, ARTICLE_CATEGORY_NAME_MAX_LENGTH),
  slug: slugSchema,
  description: optionalText(ARTICLE_CATEGORY_DESCRIPTION_MAX_LENGTH, cleanMultilineText),
  /** Prazno se čuva kao `null`. */
  icon: iconSchema.nullable().transform((value) => value || null),
  /** Prazno polje je zadani redoslijed, kao u starom sistemu. */
  sortOrder: z.preprocess(
    (value: unknown) => parseNumber(value, WHOLE_NUMBER_PATTERN) ?? DEFAULT,
    z
      .int({ error: KEY.ARTICLE_SORT_ORDER_INVALID })
      .min(MIN, { error: KEY.ARTICLE_SORT_ORDER_INVALID })
      .max(MAX, { error: KEY.ARTICLE_SORT_ORDER_INVALID }),
  ),
  status,
});
export type ArticleCategoryInput = z.infer<typeof articleCategorySchema>;
export type ArticleCategoryFormValues = z.input<typeof articleCategorySchema>;

export const articleCategoryUpdateSchema = articleCategorySchema.extend({ version: versionSchema });
export type ArticleCategoryUpdate = z.infer<typeof articleCategoryUpdateSchema>;
