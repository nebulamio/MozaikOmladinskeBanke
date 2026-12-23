import { useQuery } from "@tanstack/react-query";
import type { PublicPageKey } from "@shared/constants/publicPage.const";
import { queryKeys } from "../../api/queryKeys";
import { fetchPageContent } from "./publicPages.api";

export function usePageContent<Key extends PublicPageKey>(key: Key) {
  return useQuery({ queryKey: queryKeys.publicPages.content(key), queryFn: () => fetchPageContent(key) });
}
