import { createContext, useContext, type ReactNode } from "react";

type HeadingTag = "h2" | "h3" | "h4" | "h5";
const TAGS: readonly HeadingTag[] = ["h2", "h3", "h4", "h5"];

/** Dubina naslova: 0 je prvi ispod naslova stranice. */
const HeadingDepthContext = createContext(0);

export function HeadingSection({ children }: { children: ReactNode }) {
  const depth = useContext(HeadingDepthContext);
  return <HeadingDepthContext.Provider value={depth + 1}>{children}</HeadingDepthContext.Provider>;
}

/** Isti blok stoji i u uvodu i ispod naslova cjeline, pa nivo naslova određuje mjesto. */
export function useHeadingTag(offset: 0 | 1 = 0): HeadingTag {
  return TAGS[useContext(HeadingDepthContext) + offset] ?? "h5";
}
