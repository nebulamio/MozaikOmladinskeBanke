import type { PageContentResponse, PageContentUpdate } from "@shared/api/publicPageContract";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import type { PublicPageKey } from "@shared/constants/publicPage.const";
import { apiGet, apiPut } from "../../api/apiClient";

const contentUrl = (key: PublicPageKey) => API_ROUTES.PUBLIC_PAGES.CONTENT.replace(":key", key);

export const fetchPageContent = <Key extends PublicPageKey>(key: Key) =>
  apiGet<PageContentResponse<Key>>(contentUrl(key));
export const savePageContent = <Key extends PublicPageKey>(key: Key, input: PageContentUpdate<Key>) =>
  apiPut(contentUrl(key), input);
