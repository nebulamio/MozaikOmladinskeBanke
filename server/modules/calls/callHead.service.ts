import { APP_NAME } from "@shared/constants/app.const";
import { CALLS_PATH, callPath } from "@shared/constants/call.const";
import { DEFAULT_LOCALE } from "@shared/constants/locale.const";
import { PAGE_TEXT_MAX_LENGTH } from "@shared/constants/publicPage.const";
import { SLUG_PATTERN } from "@shared/constants/slug.const";
import { CALL_LIST_TEXTS } from "@shared/i18n/callListTexts";
import { normalizePath } from "@shared/pages/normalizePath";
import { getTabTitle } from "@shared/pages/pageTitle";
import { excerpt } from "@shared/text/excerpt";
import { EMPTY_PAGE_SEO } from "@shared/validation/pageSeo.schema";
import { env } from "../../config/env";
import { db } from "../../db/client";
import { describeError } from "../../errors/describeError";
import { renderPageHead, type PageHead } from "../public-pages/head/renderPageHead";
import { findCallPage } from "./callPage.repository";
import { readCallPage } from "./callPage.service";
import { findCallHeadData } from "./publicCalls.repository";

/** Sadržaj je sačuvan samo na jednom jeziku. */
const LOCALE = DEFAULT_LOCALE;
const CALL_PATH_PREFIX = `${CALLS_PATH}/`;

/** Oznake u `<head>` za listu poziva i stranicu jednog poziva; `null` = adresa nije nijedna od njih. */
export async function getCallsHead(requestPath: string): Promise<string | null> {
  const path = normalizePath(requestPath);
  const head = path === CALLS_PATH ? listHead(CALLS_PATH) : await readCallHead(path);
  return head && renderPageHead(head, env.APP_ORIGIN, env.ALLOW_SEARCH_INDEXING === true);
}

const { title: listTitle, lead: listLead } = CALL_LIST_TEXTS[LOCALE];

/** Zaglavlje s tekstovima liste poziva, za adresu `path`. */
const listHead = (path: string): PageHead => ({
  title: getTabTitle(EMPTY_PAGE_SEO, listTitle),
  description: listLead,
  socialTitle: listTitle,
  socialDescription: listLead,
  image: null,
  path,
  locale: LOCALE,
  isHome: false,
});

/**
 * `null` = poziva nema, pa pretraživač adresu ne upisuje. Greška baze ne smije ni srušiti stranicu ni izbaciti
 * postojeći poziv iz pretraživača: tada stranica nosi tekstove liste.
 */
async function readCallHead(path: string): Promise<PageHead | null> {
  if (!path.startsWith(CALL_PATH_PREFIX)) return null;
  const slug = path.slice(CALL_PATH_PREFIX.length);
  if (!SLUG_PATTERN.test(slug)) return null;
  try {
    return await buildCallHead(slug);
  } catch (error) {
    console.error(`Page head for call "${slug}" uses default texts:`, describeError(error));
    return listHead(callPath(slug));
  }
}

/** SEO podaci sa stranice poziva, a gdje su prazni, naslov, opis i slika poziva. */
async function buildCallHead(slug: string): Promise<PageHead | null> {
  const call = await findCallHeadData(db, slug);
  if (!call) return null;
  const saved = await findCallPage(db, call.id);
  const seo = (saved && readCallPage(call.id, saved.content)?.seo) || EMPTY_PAGE_SEO;
  return {
    title: getTabTitle(seo, call.title),
    description: seo.description || excerpt(call.description, PAGE_TEXT_MAX_LENGTH.SEO_DESCRIPTION),
    socialTitle: seo.socialTitle || seo.title || call.title || APP_NAME,
    socialDescription:
      seo.socialDescription || seo.description || excerpt(call.description, PAGE_TEXT_MAX_LENGTH.SOCIAL_DESCRIPTION),
    image: seo.image ?? call.image,
    path: callPath(call.slug),
    locale: LOCALE,
    isHome: false,
  };
}
