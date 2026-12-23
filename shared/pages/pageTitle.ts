import { APP_NAME } from "../constants/app.const";
import { BLOCK_TYPE } from "../constants/pageBlock.const";
import type { PageBlock } from "../validation/pageBlock.schema";
import type { PageContent } from "../validation/pageContent.schema";
import type { PageSeo } from "../validation/pageSeo.schema";

/** Naslov stranice od blokova: prvi vidljivi blok „Naslov“, a bez njega naziv stranice. */
export function getBlockPageTitle(blocks: readonly PageBlock[], pageName: string): string {
  const [heading] = blocks.flatMap(({ type, data, isHidden }) => (type === BLOCK_TYPE.HEADING && !isHidden ? [data.text] : []));
  return heading || pageName;
}

export interface PageDefaults {
  /** `null` = stranica nosi samo naziv platforme (landing). */
  title: string | null;
  description: string;
}

/** Naslov i opis koje stranica ima dok se u SEO podatke ne upišu drugi. */
export function getPageDefaults(content: PageContent, pageName: string): PageDefaults {
  if ("hero" in content) return { title: null, description: content.hero.subtitle };
  return { title: getBlockPageTitle(content.blocks, pageName), description: "" };
}

/** Naslov u kartici browsera i u pretraživaču; isti upisuju server i klijent. `null` = stranica nosi samo naziv platforme. */
export function getTabTitle({ title }: PageSeo, pageTitle: string | null): string {
  return title || (pageTitle ? `${pageTitle} | ${APP_NAME}` : APP_NAME);
}
