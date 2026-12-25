import { APP_NAME } from "@shared/constants/app.const";
import { DEFAULT_LOCALE } from "@shared/constants/locale.const";
import { PAGE_TEXT_MAX_LENGTH } from "@shared/constants/publicPage.const";
import { SLUG_PATTERN } from "@shared/constants/slug.const";
import { normalizePath } from "@shared/pages/normalizePath";
import { getTabTitle } from "@shared/pages/pageTitle";
import { excerpt } from "@shared/text/excerpt";
import type { PageImage } from "@shared/validation/pageBlock.schema";
import { EMPTY_PAGE_SEO, type PageSeo } from "@shared/validation/pageSeo.schema";
import { env } from "../../../config/env";
import { describeError } from "../../../errors/describeError";
import { renderPageHead, type PageHead } from "./renderPageHead";

/** Sadržaj zapisa je sačuvan samo na jednom jeziku. */
const LOCALE = DEFAULT_LOCALE;

interface HeadTexts {
  /** `null` = samo naziv platforme. */
  title: string | null;
  description: string;
}

export interface RecordHeadData extends HeadTexts {
  image: PageImage | null;
  /** `null` = zapis nema svoje SEO podatke. */
  seo: PageSeo | null;
}

interface RecordHeadSource {
  /** Adresa stranice zapisa; bez sluga je prefiks svih takvih stranica. */
  pathOf: (slug: string) => string;
  /** Naziv zapisa u logu servera. */
  recordName: string;
  /** Tekstovi kad baza ne odgovori. */
  fallback: HeadTexts;
  type?: PageHead["type"];
  /** `null` = javnog zapisa nema, pa pretraživač adresu ne upisuje. */
  find: (slug: string) => Promise<RecordHeadData | null>;
}

/**
 * Oznake u `<head>` za javnu stranicu jednog zapisa; `null` = adresa nije takva stranica ili zapisa nema.
 * Greška baze ne smije ni srušiti stranicu ni izbaciti postojeći zapis iz pretraživača: tada stranica nosi `fallback`.
 */
export async function getRecordHead(requestPath: string, source: RecordHeadSource): Promise<string | null> {
  const path = normalizePath(requestPath);
  const prefix = source.pathOf("");
  if (!path.startsWith(prefix)) return null;
  const slug = path.slice(prefix.length);
  if (!SLUG_PATTERN.test(slug)) return null;
  const record = await findOrFallback(slug, source);
  return record && render(source.pathOf(slug), record, source.type);
}

/** Oznake za stranicu s listom zapisa. */
export const renderListHead = (path: string, texts: HeadTexts): string => render(path, { ...texts, image: null, seo: null });

async function findOrFallback(slug: string, { find, recordName, fallback }: RecordHeadSource): Promise<RecordHeadData | null> {
  try {
    return await find(slug);
  } catch (error) {
    console.error(`Page head for ${recordName} "${slug}" uses default texts:`, describeError(error));
    return { ...fallback, image: null, seo: null };
  }
}

/** SEO podaci stranice, a gdje su prazni, naslov, opis i slika zapisa. */
function render(path: string, { title, description, image, seo }: RecordHeadData, type?: PageHead["type"]): string {
  const own = seo ?? EMPTY_PAGE_SEO;
  const describe = (maxLength: number) => own.description || excerpt(description, maxLength);
  const head: PageHead = {
    title: getTabTitle(own, title),
    description: describe(PAGE_TEXT_MAX_LENGTH.SEO_DESCRIPTION),
    socialTitle: own.socialTitle || own.title || title || APP_NAME,
    socialDescription: own.socialDescription || describe(PAGE_TEXT_MAX_LENGTH.SOCIAL_DESCRIPTION),
    image: own.image ?? image,
    path,
    locale: LOCALE,
    isHome: false,
    type,
  };
  return renderPageHead(head, env.APP_ORIGIN, env.ALLOW_SEARCH_INDEXING === true);
}
