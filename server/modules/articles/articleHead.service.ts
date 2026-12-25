import { articlePath } from "@shared/constants/article.const";
import { DEFAULT_LOCALE } from "@shared/constants/locale.const";
import { PUBLIC_PAGE } from "@shared/constants/publicPage.const";
import { PUBLIC_PAGE_TEXTS } from "@shared/i18n/publicPageTexts";
import { getRecordHead } from "../public-pages/head/recordHead";
import { OG_TYPE } from "../public-pages/head/renderPageHead";
import { findArticleHeadData } from "./articlePage.service";

/** Oznake u `<head>` za stranicu objavljenog članka; `null` = adresa nije objavljen članak. */
export const getArticleHead = (requestPath: string): Promise<string | null> =>
  getRecordHead(requestPath, {
    pathOf: articlePath,
    recordName: "article",
    fallback: { title: PUBLIC_PAGE_TEXTS[DEFAULT_LOCALE].name[PUBLIC_PAGE.RESULTS], description: "" },
    type: OG_TYPE.ARTICLE,
    find: findArticleHeadData,
  });
