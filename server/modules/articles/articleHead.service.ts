import { articlePath } from "@shared/constants/article.const";
import { DEFAULT_LOCALE } from "@shared/constants/locale.const";
import { PAGE_TEXT_MAX_LENGTH, PUBLIC_PAGE } from "@shared/constants/publicPage.const";
import { SLUG_PATTERN } from "@shared/constants/slug.const";
import { PUBLIC_PAGE_TEXTS } from "@shared/i18n/publicPageTexts";
import { normalizePath } from "@shared/pages/normalizePath";
import { getTabTitle } from "@shared/pages/pageTitle";
import { excerpt } from "@shared/text/excerpt";
import { EMPTY_PAGE_SEO, type PageSeo } from "@shared/validation/pageSeo.schema";
import { env } from "../../config/env";
import { describeError } from "../../errors/describeError";
import { OG_TYPE, renderPageHead, type PageHead } from "../public-pages/head/renderPageHead";
import { findArticleHeadData } from "./articlePage.service";

/** Sadržaj je sačuvan samo na jednom jeziku. */
const LOCALE = DEFAULT_LOCALE;
const ARTICLE_PATH_PREFIX = articlePath("");

/** Oznake u `<head>` za stranicu članka; `null` = adresa nije objavljen članak, pa je pretraživač ne upisuje. */
export async function getArticleHead(requestPath: string): Promise<string | null> {
  const path = normalizePath(requestPath);
  if (!path.startsWith(ARTICLE_PATH_PREFIX)) return null;
  const slug = path.slice(ARTICLE_PATH_PREFIX.length);
  if (!SLUG_PATTERN.test(slug)) return null;
  const head = await readArticleHead(slug);
  return head && renderPageHead(head, env.APP_ORIGIN, env.ALLOW_SEARCH_INDEXING === true);
}

/**
 * Greška baze ne smije ni srušiti stranicu ni izbaciti postojeći članak iz pretraživača: tada stranica nosi
 * naziv „Naši rezultati“.
 */
async function readArticleHead(slug: string): Promise<PageHead | null> {
  try {
    const article = await findArticleHeadData(slug);
    return article ? buildHead(article) : null;
  } catch (error) {
    console.error(`Page head for article "${slug}" uses default texts:`, describeError(error));
    const title = PUBLIC_PAGE_TEXTS[LOCALE].name[PUBLIC_PAGE.RESULTS];
    return buildHead({ slug, title, shortDescription: null, image: null, seo: null });
  }
}

interface ArticleHeadData {
  slug: string;
  title: string;
  shortDescription: string | null;
  image: PageHead["image"];
  seo: PageSeo | null;
}

/** SEO podaci sa stranice članka, a gdje su prazni, naslov, kratki opis i slika iz forme. */
function buildHead({ slug, title, shortDescription, image, seo }: ArticleHeadData): PageHead {
  const own = seo ?? EMPTY_PAGE_SEO;
  const describe = (maxLength: number) => own.description || excerpt(shortDescription ?? "", maxLength);
  return {
    title: getTabTitle(own, title),
    description: describe(PAGE_TEXT_MAX_LENGTH.SEO_DESCRIPTION),
    socialTitle: own.socialTitle || own.title || title,
    socialDescription: own.socialDescription || describe(PAGE_TEXT_MAX_LENGTH.SOCIAL_DESCRIPTION),
    image: own.image ?? image,
    path: articlePath(slug),
    locale: LOCALE,
    isHome: false,
    type: OG_TYPE.ARTICLE,
  };
}
