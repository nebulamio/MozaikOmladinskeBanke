import { createContext, useContext, type ReactNode } from "react";

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5";
const TAGS: readonly HeadingTag[] = ["h1", "h2", "h3", "h4", "h5"];

const PAGE_TITLE_DEPTH = 0;
/** Zadano je prvi nivo ispod naslova stranice. */
const HeadingDepthContext = createContext(PAGE_TITLE_DEPTH + 1);

/** Na stranici od blokova sadržaj bloka je ispod bloka „Podnaslov“. */
const contentDepth = (depth: number): number => (depth === PAGE_TITLE_DEPTH ? depth + 2 : depth);

export function HeadingSection({ children }: { children: ReactNode }) {
  const depth = contentDepth(useContext(HeadingDepthContext));
  return <HeadingDepthContext.Provider value={depth + 1}>{children}</HeadingDepthContext.Provider>;
}

/** Stranica sastavljena samo od blokova: blok „Naslov“ je naslov stranice. */
export function PageTitleSection({ children }: { children: ReactNode }) {
  return <HeadingDepthContext.Provider value={PAGE_TITLE_DEPTH}>{children}</HeadingDepthContext.Provider>;
}

const tagAt = (depth: number): HeadingTag => TAGS[depth] ?? "h5";

/** Isti blok stoji i u uvodu i ispod naslova cjeline, pa nivo naslova određuje mjesto. */
export function useHeadingTag(offset: 0 | 1 = 0): HeadingTag {
  return tagAt(useContext(HeadingDepthContext) + offset);
}

/** Naslov u bloku: naslov bloka, kartice ili koraka. */
export function useContentHeadingTag(): HeadingTag {
  return tagAt(contentDepth(useContext(HeadingDepthContext)));
}

/** Podnaslov u tekstu; na stranici od blokova je ispod bloka „Podnaslov“. */
export function useTextHeadingTag(): HeadingTag {
  const depth = useContext(HeadingDepthContext);
  return tagAt(depth === PAGE_TITLE_DEPTH ? depth + 2 : depth + 1);
}
