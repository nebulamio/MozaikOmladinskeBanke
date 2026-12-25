import type { Response } from "express";
import { TAG_MANAGER_META_NAME } from "@shared/constants/tagManager.const";
import { env } from "../config/env";
import { getBanksHead } from "../modules/banks/public/bankHead.service";
import { getArticleHead } from "../modules/articles/articleHead.service";
import { getCallsHead } from "../modules/calls/callHead.service";
import { getPageHead } from "../modules/public-pages/head/pageHead.service";
import { getQuizHead } from "../modules/quizzes/quizHead.service";

/** Mjesto u client/index.html na koje dolaze naslov, opis i ostale oznake stranice. */
const HEAD_PLACEHOLDER = "<!--page-head-->";

/** Klijent učitava Tag Manager tek kad osoba dozvoli kolačiće (client/src/modules/cookie-consent/). */
const TAG_MANAGER_META = env.APP_GTM_ID ? `<meta name="${TAG_MANAGER_META_NAME}" content="${env.APP_GTM_ID}" />` : "";

/** Šalje index.html klijenta s oznakama za traženu adresu. */
export async function sendClientPage(res: Response, template: string, path: string): Promise<void> {
  if (!template.includes(HEAD_PLACEHOLDER)) throw new Error(`client/index.html is missing ${HEAD_PLACEHOLDER}`);
  const head =
    (await getCallsHead(path)) ??
    (await getBanksHead(path)) ??
    (await getArticleHead(path)) ??
    (await getQuizHead(path)) ??
    (await getPageHead(path));
  // Funkcija, jer bi `$&` u tekstu stranice bio naredba za zamjenu.
  const html = template.replace(HEAD_PLACEHOLDER, () => head + TAG_MANAGER_META);
  // Oznake se mijenjaju kad i sadržaj, pa browser svaki put pita da li je kopija još ispravna.
  res.set("Cache-Control", "no-cache").type("html").send(html);
}
