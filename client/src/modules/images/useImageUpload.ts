import { useState, type ChangeEvent } from "react";
import { useIsMutating, useMutation } from "@tanstack/react-query";
import type { UploadedImage } from "@shared/api/imageContract";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { IMAGE_MAX_BYTES, IMAGE_UPLOAD_TYPES } from "@shared/constants/image.const";
import { getApiErrorMessage } from "../../api/getApiErrorMessage";
import { queryKeys } from "../../api/queryKeys";
import { getErrorMessage } from "../../i18n/errorMessage";
import { uploadImage } from "./images.api";

/** Izbor i slanje jedne slike: vrsta i veličina se provjere prije slanja, a poslata slika ide u `onUploaded`. */
export function useImageUpload(onUploaded: (image: UploadedImage) => void) {
  const [fileError, setFileError] = useState<string>();
  const upload = useMutation({ mutationKey: queryKeys.images.upload, mutationFn: uploadImage });

  function pickFile({ target }: ChangeEvent<HTMLInputElement>): void {
    const [file] = target.files ?? [];
    // Isti fajl se smije izabrati ponovo, npr. poslije prekida veze.
    target.value = "";
    if (!file || upload.isPending) return;
    upload.reset();
    if (!IMAGE_UPLOAD_TYPES.some((type) => type === file.type)) {
      return setFileError(getErrorMessage(ErrorKey.IMAGE.NOT_SUPPORTED));
    }
    if (file.size > IMAGE_MAX_BYTES) return setFileError(getErrorMessage(ErrorKey.IMAGE.TOO_LARGE));
    setFileError(undefined);
    // Ako polje u međuvremenu nestane, `onSuccess` ovdje se ne poziva.
    upload.mutate(file, { onSuccess: onUploaded });
  }

  return {
    pickFile,
    isPending: upload.isPending,
    isSuccess: upload.isSuccess,
    error: fileError ?? (upload.error ? getApiErrorMessage(upload.error) : undefined),
  };
}

/** Neka slika se još šalje; forma dotle čeka, jer slika u nju ulazi tek kad se pošalje do kraja. */
export const useIsImageUploading = () => useIsMutating({ mutationKey: queryKeys.images.upload }) > 0;
