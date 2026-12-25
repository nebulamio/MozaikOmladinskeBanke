import { PUBLIC_PAGE, PUBLIC_PAGE_PATH } from "./publicPage.const";

/** Isti skup važi za članak i za kategoriju članaka; posjetilac vidi samo objavljeno. */
export const ARTICLE_STATUS = {
  DRAFT: "draft",
  PUBLISHED: "published",
  ARCHIVED: "archived",
} as const;
export type ArticleStatus = (typeof ARTICLE_STATUS)[keyof typeof ARTICLE_STATUS];

export const ARTICLE_TITLE_MAX_LENGTH = 255;
export const ARTICLE_SHORT_DESCRIPTION_MAX_LENGTH = 1000;

export const ARTICLE_CATEGORY_NAME_MAX_LENGTH = 100;
export const ARTICLE_CATEGORY_DESCRIPTION_MAX_LENGTH = 1000;
/** Manji broj ide prvi; granice i početna vrijednost su iz starog sistema. */
export const ARTICLE_CATEGORY_SORT_ORDER = { MIN: -1_000_000, MAX: 1_000_000, DEFAULT: 0 } as const;

/** Članak smije biti u ovoliko kategorija; granica samo štiti server. */
export const ARTICLE_CATEGORIES_MAX = 100;

/** Članci izabrane kategorije u bloku na javnoj stranici stižu po stranicama ove veličine. */
export const PUBLIC_ARTICLES_PAGE_SIZE = 9;

const ARTICLES_PATH = PUBLIC_PAGE_PATH[PUBLIC_PAGE.RESULTS];
/** Javna stranica jednog članka, ispod stranice „Naši rezultati“. */
export const ARTICLE_PATH_PATTERN = `${ARTICLES_PATH}/:slug`;
export const articlePath = (slug: string) => `${ARTICLES_PATH}/${slug}`;
