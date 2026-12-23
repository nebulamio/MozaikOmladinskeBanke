import { useEffect } from "react";
import { APP_NAME } from "@shared/constants/app.const";
import { BLOCK_TYPE } from "@shared/constants/pageBlock.const";
import type { PageBlock } from "@shared/validation/pageBlock.schema";
import { usePageValue } from "../editor/PageContentContext";

/** Stranica od blokova: naslov kartice preglednika prati prvi vidljivi blok „Naslov“. */
export function BlockPageTitle({ fallback }: { fallback: string }) {
  const blocks = usePageValue<PageBlock[]>("blocks");
  const [heading] = blocks.flatMap(({ type, data, isHidden }) => (type === BLOCK_TYPE.HEADING && !isHidden ? [data.text] : []));
  const title = heading || fallback;
  useEffect(() => {
    document.title = `${title} | ${APP_NAME}`;
  }, [title]);
  return null;
}
