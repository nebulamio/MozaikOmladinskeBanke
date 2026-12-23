import type { PublicPageKey } from "../constants/publicPage.const";
import type { PageContentMap } from "../validation/pageContent.schema";

export interface PageContentResponse<Key extends PublicPageKey = PublicPageKey> {
  /** `null` dok stranica nije nijednom sačuvana; tada klijent prikazuje početni tekst. */
  content: PageContentMap[Key] | null;
  version: number;
}

export interface PageContentUpdate<Key extends PublicPageKey = PublicPageKey> {
  content: PageContentMap[Key];
  /** Verzija od koje je uređivanje krenulo. */
  version: number;
}
