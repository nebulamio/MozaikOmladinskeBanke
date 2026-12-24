import { DEFAULT_LOCALE } from "@shared/constants/locale.const";
import { PUBLIC_PAGE, PUBLIC_PAGE_PATH, type PublicPageKey } from "@shared/constants/publicPage.const";
import { PUBLIC_PAGE_TEXTS } from "@shared/i18n/publicPageTexts";
import { normalizePath } from "@shared/pages/normalizePath";
import { getPageDefaults, getTabTitle, type PageDefaults } from "@shared/pages/pageTitle";
import type { PageContent } from "@shared/validation/pageContent.schema";
import { EMPTY_PAGE_SEO } from "@shared/validation/pageSeo.schema";
import { APP_NAME } from "@shared/constants/app.const";
import { env } from "../../../config/env";
import { describeError } from "../../../errors/describeError";
import { getPageContent } from "../publicPages.service";
import { renderPageHead, renderPrivateHead, type PageHead } from "./renderPageHead";

/** Sadržaj je sačuvan samo na jednom jeziku. */
const LOCALE = DEFAULT_LOCALE;

const PAGE_AT = new Map<string, PublicPageKey>(Object.values(PUBLIC_PAGE).map((key) => [PUBLIC_PAGE_PATH[key], key]));

/** Oznake u `<head>` za adresu; isti HTML dobijaju posjetilac, pretraživač i društvena mreža. */
export async function getPageHead(requestPath: string): Promise<string> {
  const key = PAGE_AT.get(normalizePath(requestPath));
  if (!key) return renderPrivateHead();
  return renderPageHead(buildPageHead(key, await readContent(key)), env.APP_ORIGIN, env.ALLOW_SEARCH_INDEXING === true);
}

/** Greška baze ne smije srušiti stranicu, jer se ona i bez ovih podataka može prikazati. */
async function readContent(key: PublicPageKey): Promise<PageContent | null> {
  try {
    return (await getPageContent(key)).content;
  } catch (error) {
    console.error(`Page head for "${key}" uses default texts:`, describeError(error));
    return null;
  }
}

function buildPageHead(key: PublicPageKey, content: PageContent | null): PageHead {
  const seo = content?.seo ?? EMPTY_PAGE_SEO;
  const initial = getInitialDefaults(key);
  const defaults = content ? getPageDefaults(content, initial.title ?? APP_NAME) : initial;
  const description = seo.description || defaults.description;
  return {
    title: getTabTitle(seo, defaults.title),
    description,
    socialTitle: seo.socialTitle || seo.title || (defaults.title ?? APP_NAME),
    socialDescription: seo.socialDescription || description,
    image: seo.image,
    path: PUBLIC_PAGE_PATH[key],
    locale: LOCALE,
    isHome: key === PUBLIC_PAGE.LANDING,
  };
}

/** Dok stranica nije sačuvana, važe tekstovi iz kataloga. */
function getInitialDefaults(key: PublicPageKey): PageDefaults {
  const { name, landingSubtitle } = PUBLIC_PAGE_TEXTS[LOCALE];
  return key === PUBLIC_PAGE.LANDING ? { title: null, description: landingSubtitle } : { title: name[key], description: "" };
}
