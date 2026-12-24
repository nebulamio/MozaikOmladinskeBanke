import type { PageContentResponse, PageContentUpdate, PageDraftResponse, PublicPageListItem } from "@shared/api/publicPageContract";
import type { UploadedImage } from "@shared/api/imageContract";
import { SCREEN } from "@shared/access/catalog";
import type { PageScreenKey } from "@shared/access/publicPageAccess";
import { API_ROUTES, withPageKey } from "@shared/constants/apiRoutes.const";
import type { PublicPageKey } from "@shared/constants/publicPage.const";
import { apiGet, apiPut, apiUpload } from "../../api/apiClient";

const LIST_ROUTE: Record<PageScreenKey, string> = {
  [SCREEN.PUBLIC_PAGES]: API_ROUTES.PUBLIC_PAGES.LIST,
  [SCREEN.LEGAL_PAGES]: API_ROUTES.PUBLIC_PAGES.LEGAL_LIST,
};
const contentUrl = (key: PublicPageKey) => withPageKey(API_ROUTES.PUBLIC_PAGES.CONTENT, key);

export const fetchPageList = (screen: PageScreenKey) => apiGet<PublicPageListItem[]>(LIST_ROUTE[screen]);
export const fetchPageContent = <Key extends PublicPageKey>(key: Key) =>
  apiGet<PageContentResponse<Key>>(contentUrl(key));
export const fetchPageDraft = <Key extends PublicPageKey>(key: Key) =>
  apiGet<PageDraftResponse<Key>>(withPageKey(API_ROUTES.PUBLIC_PAGES.DRAFT, key));
export const savePageContent = <Key extends PublicPageKey>(key: Key, input: PageContentUpdate<Key>) =>
  apiPut(contentUrl(key), input);

/** Dimenzije dolaze sa servera, poslije obrade. */
export const uploadImage = (file: File) => apiUpload<UploadedImage>(API_ROUTES.IMAGES.UPLOAD, file);
