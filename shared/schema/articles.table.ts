import { sql } from "drizzle-orm";
import { check, index, integer, jsonb, pgTable, primaryKey, text, uniqueIndex, uuid, varchar } from "drizzle-orm/pg-core";
import {
  ARTICLE_CATEGORY_DESCRIPTION_MAX_LENGTH,
  ARTICLE_CATEGORY_NAME_MAX_LENGTH,
  ARTICLE_CATEGORY_SORT_ORDER,
  ARTICLE_SHORT_DESCRIPTION_MAX_LENGTH,
  ARTICLE_STATUS,
  ARTICLE_TITLE_MAX_LENGTH,
  type ArticleStatus,
} from "../constants/article.const";
import { EMOJI_MAX_LENGTH } from "../constants/pageBlock.const";
import { SLUG_MAX_LENGTH, SLUG_PATTERN } from "../constants/slug.const";
import type { BlockPageContent } from "../validation/pageContent.schema";
import { actorColumn, auditColumns, deletedByRequiresDeletedAt, isNotDeleted, softDeleteColumns } from "./audit";
import { images } from "./images.table";
import { foldedText, isBetween, isNotBlank, isOneOf, matchesPattern } from "./sqlConstraint";
import { createdAt } from "./timestamps";

/** Server po ovim imenima prepoznaje zauzetu adresu članka te zauzet naziv i zauzetu adresu kategorije. */
export const ARTICLES_SLUG_UNIQUE = "articles_slug_unique";
export const ARTICLE_CATEGORIES_NAME_UNIQUE = "article_categories_name_unique";
export const ARTICLE_CATEGORIES_SLUG_UNIQUE = "article_categories_slug_unique";

/** Kategorija grupiše članke u bloku „Kategorije i članci“; svoju stranicu nema. Malo ih je, pa lista nema svoj indeks. */
export const articleCategories = pgTable(
  "article_categories",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    name: varchar("name", { length: ARTICLE_CATEGORY_NAME_MAX_LENGTH }).notNull(),
    slug: varchar("slug", { length: SLUG_MAX_LENGTH }).notNull(),
    description: varchar("description", { length: ARTICLE_CATEGORY_DESCRIPTION_MAX_LENGTH }),
    /** Ključ iz `CONTENT_ICON` ili emoji, kao ikona kartice na javnoj stranici. */
    icon: varchar("icon", { length: EMOJI_MAX_LENGTH }),
    status: text("status").$type<ArticleStatus>().notNull().default(ARTICLE_STATUS.DRAFT),
    /** Manji broj ide prvi. */
    sortOrder: integer("sort_order").notNull().default(ARTICLE_CATEGORY_SORT_ORDER.DEFAULT),
    /** Raste sa svakim čuvanjem; po njoj server odbija izmjenu nastalu na starim podacima. */
    version: integer("version").notNull().default(1),
    ...auditColumns(),
    ...softDeleteColumns(),
  },
  (table) => [
    // Posjetilac dvije kategorije istog naziva ne bi razlikovao. Naziv i adresa obrisane su opet slobodni.
    uniqueIndex(ARTICLE_CATEGORIES_NAME_UNIQUE).on(foldedText(table.name)).where(isNotDeleted(table.deletedAt)),
    uniqueIndex(ARTICLE_CATEGORIES_SLUG_UNIQUE).on(table.slug).where(isNotDeleted(table.deletedAt)),
    check("article_categories_name_not_blank_check", isNotBlank(table.name)),
    check("article_categories_slug_check", matchesPattern(table.slug, SLUG_PATTERN)),
    check("article_categories_description_not_blank_check", isNotBlank(table.description)),
    check("article_categories_icon_not_blank_check", isNotBlank(table.icon)),
    check("article_categories_status_check", isOneOf(table.status, Object.values(ARTICLE_STATUS))),
    check(
      "article_categories_sort_order_check",
      isBetween(table.sortOrder, ARTICLE_CATEGORY_SORT_ORDER.MIN, ARTICLE_CATEGORY_SORT_ORDER.MAX),
    ),
    check("article_categories_version_check", sql`${table.version} >= 1`),
    check("article_categories_deleted_by_check", deletedByRequiresDeletedAt(table)),
  ],
);

/** Članak kako ga vidi kartica u bloku; tekst je u `article_pages`. Članaka je malo, pa lista nema svoj indeks. */
export const articles = pgTable(
  "articles",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    title: varchar("title", { length: ARTICLE_TITLE_MAX_LENGTH }).notNull(),
    /** Dio javne adrese: `/nasi-rezultati/<slug>`. */
    slug: varchar("slug", { length: SLUG_MAX_LENGTH }).notNull(),
    shortDescription: varchar("short_description", { length: ARTICLE_SHORT_DESCRIPTION_MAX_LENGTH }),
    status: text("status").$type<ArticleStatus>().notNull().default(ARTICLE_STATUS.DRAFT),
    imageId: uuid("image_id").references(() => images.id, { onDelete: "restrict" }),
    /** Dimenzije stoje uz sliku, da stranica rezerviše mjesto prije nego što se slika učita. */
    imageWidth: integer("image_width"),
    imageHeight: integer("image_height"),
    /** Raste sa svakim čuvanjem forme; tekst članka ima svoju verziju. */
    version: integer("version").notNull().default(1),
    ...auditColumns(),
    ...softDeleteColumns(),
  },
  (table) => [
    // Adresa obrisanog članka je opet slobodna.
    uniqueIndex(ARTICLES_SLUG_UNIQUE).on(table.slug).where(isNotDeleted(table.deletedAt)),
    check("articles_title_not_blank_check", isNotBlank(table.title)),
    check("articles_slug_check", matchesPattern(table.slug, SLUG_PATTERN)),
    check("articles_short_description_not_blank_check", isNotBlank(table.shortDescription)),
    check("articles_status_check", isOneOf(table.status, Object.values(ARTICLE_STATUS))),
    check(
      "articles_image_check",
      sql`num_nonnulls(${table.imageId}, ${table.imageWidth}, ${table.imageHeight}) IN (0, 3)
        AND ${table.imageWidth} > 0 AND ${table.imageHeight} > 0`,
    ),
    check("articles_version_check", sql`${table.version} >= 1`),
    check("articles_deleted_by_check", deletedByRequiresDeletedAt(table)),
  ],
);

/**
 * Kategorije članka. Red se briše kad se kategorija skine s članka; kad se obriše sama kategorija, red ostaje,
 * a upiti je preskaču po `deleted_at`.
 */
export const articleCategoryLinks = pgTable(
  "article_category_links",
  {
    articleId: integer("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    categoryId: integer("category_id")
      .notNull()
      .references(() => articleCategories.id, { onDelete: "restrict" }),
    createdAt: createdAt(),
    createdBy: actorColumn("created_by"),
  },
  (table) => [
    primaryKey({ columns: [table.articleId, table.categoryId] }),
    // Članci izabrane kategorije: blok na javnoj stranici i filter liste.
    index("article_category_links_category_id_idx").on(table.categoryId),
  ],
);

/** Tekst članka (blokovi i SEO podaci) koji se uređuje na samoj stranici; dok reda nema, članak nema sadržaj. */
export const articlePages = pgTable(
  "article_pages",
  {
    articleId: integer("article_id")
      .primaryKey()
      .references(() => articles.id, { onDelete: "cascade" }),
    content: jsonb("content").$type<BlockPageContent>().notNull(),
    /** Raste sa svakim čuvanjem; po njoj server odbija izmjenu nastalu na starom sadržaju. */
    version: integer("version").notNull().default(1),
    ...auditColumns(),
  },
  (table) => [check("article_pages_version_check", sql`${table.version} >= 1`)],
);
