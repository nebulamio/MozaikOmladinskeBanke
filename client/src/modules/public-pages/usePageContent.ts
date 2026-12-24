import { useQuery } from "@tanstack/react-query";
import type { PublicPageKey } from "@shared/constants/publicPage.const";
import { queryKeys } from "../../api/queryKeys";
import { fetchPageContent, fetchPageDraft } from "./publicPages.api";

/** Ono što vidi posjetilac. */
export function usePageContent<Key extends PublicPageKey>(key: Key, isEnabled = true) {
  return useQuery({
    queryKey: queryKeys.publicPages.content(key),
    queryFn: () => fetchPageContent(key),
    enabled: isEnabled,
  });
}

/** Cijeli sadržaj s verzijom; server ga daje samo osobi koja smije uređivati. */
export function usePageDraft<Key extends PublicPageKey>(key: Key, isEnabled: boolean) {
  return useQuery({
    queryKey: queryKeys.publicPages.draft(key),
    queryFn: () => fetchPageDraft(key),
    enabled: isEnabled,
  });
}
