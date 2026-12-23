import type { PageContentResponse, PageContentUpdate, PageDraftResponse, PublicPageListItem } from "@shared/api/publicPageContract";
import type { UploadedImage } from "@shared/api/imageContract";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import type { PublicPageKey } from "@shared/constants/publicPage.const";
import { apiGet, apiPut, apiUpload } from "../../api/apiClient";

const withKey = (route: string, key: PublicPageKey) => route.replace(":key", key);
const contentUrl = (key: PublicPageKey) => withKey(API_ROUTES.PUBLIC_PAGES.CONTENT, key);

export const fetchPublicPages = () => apiGet<PublicPageListItem[]>(API_ROUTES.PUBLIC_PAGES.LIST);
export const fetchPageContent = <Key extends PublicPageKey>(key: Key) =>
  apiGet<PageContentResponse<Key>>(contentUrl(key));
export const fetchPageDraft = <Key extends PublicPageKey>(key: Key) =>
  apiGet<PageDraftResponse<Key>>(withKey(API_ROUTES.PUBLIC_PAGES.DRAFT, key));
export const savePageContent = <Key extends PublicPageKey>(key: Key, input: PageContentUpdate<Key>) =>
  apiPut(contentUrl(key), input);

/** Dimenzije dolaze sa servera, poslije obrade. */
export const uploadImage = (file: File) => apiUpload<UploadedImage>(API_ROUTES.IMAGES.UPLOAD, file);
