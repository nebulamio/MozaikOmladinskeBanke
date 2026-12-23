import { check, integer, jsonb, pgTable, text } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { PUBLIC_PAGE, type PublicPageKey } from "../constants/publicPage.const";
import type { PageContentMap } from "../validation/pageContent.schema";
import { auditColumns } from "./audit";
import { isOneOf } from "./sqlConstraint";

/** Sačuvan sadržaj javne stranice; dok reda nema, važi početni tekst iz kataloga prevoda. */
export const pageContents = pgTable(
  "page_contents",
  {
    pageKey: text("page_key").$type<PublicPageKey>().primaryKey(),
    content: jsonb("content").$type<PageContentMap[PublicPageKey]>().notNull(),
    /** Raste sa svakim čuvanjem; po njoj server odbija izmjenu nastalu na starom sadržaju. */
    version: integer("version").notNull().default(1),
    ...auditColumns(),
  },
  (table) => [
    check("page_contents_page_key_check", isOneOf(table.pageKey, Object.values(PUBLIC_PAGE))),
    check("page_contents_version_check", sql`${table.version} >= 1`),
  ],
);
