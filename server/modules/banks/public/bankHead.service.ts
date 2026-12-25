import { BANK_NAME_PREFIX, BANKS_PATH, bankPath } from "@shared/constants/bank.const";
import { DEFAULT_LOCALE } from "@shared/constants/locale.const";
import { PAGE_TEXT_MAX_LENGTH } from "@shared/constants/publicPage.const";
import { SLUG_PATTERN } from "@shared/constants/slug.const";
import { BANK_LIST_TEXTS } from "@shared/i18n/bankListTexts";
import { normalizePath } from "@shared/pages/normalizePath";
import { getTabTitle } from "@shared/pages/pageTitle";
import { excerpt } from "@shared/text/excerpt";
import { EMPTY_PAGE_SEO } from "@shared/validation/pageSeo.schema";
import { env } from "../../../config/env";
import { db } from "../../../db/client";
import { describeError } from "../../../errors/describeError";
import { renderPageHead, type PageHead } from "../../public-pages/head/renderPageHead";
import { findPublicLogos } from "../bankLogos.repository";
import { findPublicBank, findPublicDescription } from "./publicBanks.repository";

/** Naziv i opis banke postoje samo na jednom jeziku. */
const LOCALE = DEFAULT_LOCALE;
const BANK_PATH_PREFIX = `${BANKS_PATH}/`;

const TEXTS = BANK_LIST_TEXTS[LOCALE];

/** Oznake u `<head>` za listu banaka i stranicu jedne banke; `null` = adresa nije nijedna od njih. */
export async function getBanksHead(requestPath: string): Promise<string | null> {
  const path = normalizePath(requestPath);
  const head = path === BANKS_PATH ? listHead(BANKS_PATH) : await readBankHead(path);
  return head && renderPageHead(head, env.APP_ORIGIN, env.ALLOW_SEARCH_INDEXING === true);
}

/** Zaglavlje s tekstovima liste banaka, za adresu `path`. */
const listHead = (path: string): PageHead => ({
  title: getTabTitle(EMPTY_PAGE_SEO, TEXTS.title),
  description: TEXTS.lead,
  socialTitle: TEXTS.title,
  socialDescription: TEXTS.lead,
  image: null,
  path,
  locale: LOCALE,
  isHome: false,
});

/**
 * `null` = banke nema, pa pretraživač adresu ne upisuje. Greška baze ne smije ni srušiti stranicu ni izbaciti
 * postojeću banku iz pretraživača: tada stranica nosi tekstove liste.
 */
async function readBankHead(path: string): Promise<PageHead | null> {
  if (!path.startsWith(BANK_PATH_PREFIX)) return null;
  const slug = path.slice(BANK_PATH_PREFIX.length);
  if (!SLUG_PATTERN.test(slug)) return null;
  try {
    return await buildBankHead(slug);
  } catch (error) {
    console.error(`Page head for bank "${slug}" uses default texts:`, describeError(error));
    return listHead(bankPath(slug));
  }
}

/** Naziv banke, opis najnovije javne godine i logo. */
async function buildBankHead(slug: string): Promise<PageHead | null> {
  const bank = await findPublicBank(db, slug);
  if (!bank) return null;
  const [logos, yearDescription] = await Promise.all([findPublicLogos(db, [bank.id]), findPublicDescription(db, bank.id)]);
  const name = `${BANK_NAME_PREFIX} ${bank.place}`;
  const description = yearDescription || `${name} — ${TEXTS.bankOnPlatform}`;
  return {
    title: getTabTitle(EMPTY_PAGE_SEO, name),
    description: excerpt(description, PAGE_TEXT_MAX_LENGTH.SEO_DESCRIPTION),
    socialTitle: name,
    socialDescription: excerpt(description, PAGE_TEXT_MAX_LENGTH.SOCIAL_DESCRIPTION),
    image: logos.get(bank.id) ?? null,
    path: bankPath(bank.slug),
    locale: LOCALE,
    isHome: false,
  };
}
