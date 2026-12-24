import { useEffect } from "react";
import { getBlockPageTitle, getTabTitle } from "@shared/pages/pageTitle";
import type { PageBlock } from "@shared/validation/pageBlock.schema";
import type { PageSeo } from "@shared/validation/pageSeo.schema";
import { usePageValue } from "../editor/PageContentContext";

/** Stranica od blokova: naslov kartice browsera je onaj iz SEO podataka, inače prati prvi vidljivi blok „Naslov“. */
export function BlockPageTitle({ fallback }: { fallback: string }) {
  const blocks = usePageValue<PageBlock[]>("blocks");
  const title = getTabTitle(usePageValue<PageSeo>("seo"), getBlockPageTitle(blocks, fallback));
  useEffect(() => {
    document.title = title;
  }, [title]);
  return null;
}
