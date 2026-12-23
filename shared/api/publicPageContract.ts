import type { PublicPageKey } from "../constants/publicPage.const";
import type { PageContentMap } from "../validation/pageContent.schema";

/** Red u spisku stranica; spisak ima sve stranice iz `PUBLIC_PAGE`, i one koje niko nije mijenjao. */
export interface PublicPageListItem {
  key: PublicPageKey;
  /** `null` dok stranica nije nijednom sačuvana. */
  lastChange: { at: string; firstName: string; lastName: string } | null;
}

export interface PageContentResponse<Key extends PublicPageKey = PublicPageKey> {
  /** Bez sakrivenih blokova; `null` dok stranica nije nijednom sačuvana, pa klijent prikazuje početni tekst. */
  content: PageContentMap[Key] | null;
}

/** Cijeli sadržaj, za osobu koja uređuje. */
export interface PageDraftResponse<Key extends PublicPageKey = PublicPageKey> extends PageContentResponse<Key> {
  version: number;
}

export interface PageContentUpdate<Key extends PublicPageKey = PublicPageKey> {
  content: PageContentMap[Key];
  /** Verzija od koje je uređivanje krenulo. */
  version: number;
}
