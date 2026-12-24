import type { UploadedImage } from "@shared/api/imageContract";
import { API_ROUTES, withId } from "@shared/constants/apiRoutes.const";
import { apiUpload } from "../../api/apiClient";

/** Dimenzije dolaze sa servera, poslije obrade. */
export const uploadImage = (file: File) => apiUpload<UploadedImage>(API_ROUTES.IMAGES.UPLOAD, file);

/** Adresa učitane slike. */
export const imageUrl = (id: string) => withId(API_ROUTES.IMAGES.FILE, id);
