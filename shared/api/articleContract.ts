import type { ArticleStatus } from "../constants/article.const";
import type { BlockPageContent } from "../validation/pageContent.schema";
import type { PageImage } from "../validation/pageBlock.schema";

/** Red liste članaka u administraciji. */
export interface ArticleListItem {
  id: number;
  title: string;
  slug: string;
  status: ArticleStatus;
  /** Redoslijedom kojim se kategorije prikazuju. */
  categories: { id: number; name: string }[];
  /** ISO vrijeme. */
  createdAt: string;
}

/** Članak kako ga čita forma. */
export interface ArticleDetails {
  id: number;
  /** Zadnja verzija; forma je vraća pri čuvanju. */
  version: number;
  title: string;
  slug: string;
  shortDescription: string | null;
  status: ArticleStatus;
  image: PageImage | null;
  categoryIds: number[];
}

/** Kategorija u formi članka i u filteru liste. */
export interface ArticleCategoryOption {
  id: number;
  name: string;
  status: ArticleStatus;
}

/** Odgovor na kreiranje članka ili kategorije. */
export interface CreatedArticleItem {
  id: number;
}

/** Red liste kategorija u administraciji. */
export interface ArticleCategoryListItem {
  id: number;
  name: string;
  slug: string;
  icon: string | null;
  status: ArticleStatus;
  sortOrder: number;
  /** ISO vrijeme. */
  createdAt: string;
}

/** Kategorija kako je čita forma. */
export interface ArticleCategoryDetails {
  id: number;
  version: number;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  status: ArticleStatus;
  sortOrder: number;
}

/** Članak na kartici u bloku „Kategorije i članci“. */
export interface PublicArticle {
  id: number;
  slug: string;
  title: string;
  shortDescription: string | null;
  image: PageImage | null;
}

export interface PublicArticleCategory {
  id: number;
  name: string;
  description: string | null;
  icon: string | null;
}

/** Ono što stranica članka prikazuje svima. */
export interface PublicArticleDetails {
  id: number;
  slug: string;
  title: string;
  shortDescription: string | null;
  /** Bez sakrivenih blokova; `null` dok tekst niko nije napisao. */
  content: BlockPageContent | null;
}

/** Stranica članka bilo kojeg statusa, sa svim blokovima i verzijom teksta. */
export interface ArticleDraft extends PublicArticleDetails {
  status: ArticleStatus;
  contentVersion: number;
}
