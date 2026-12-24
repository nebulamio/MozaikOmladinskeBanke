import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { IMAGE_MAX_BYTES, IMAGE_UPLOAD_TYPES } from "@shared/constants/image.const";
import type { PageImage } from "@shared/validation/pageBlock.schema";
import { getApiErrorMessage } from "../../../api/getApiErrorMessage";
import { queryKeys } from "../../../api/queryKeys";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { ImageIcon } from "../../../components/ui/icons";
import { getErrorMessage } from "../../../i18n/errorMessage";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { uploadImage } from "../publicPages.api";
import { FieldErrorBox } from "./FieldErrorBox";
import { usePageField } from "./usePageField";

/** Dugme za izbor slike; slika se odmah šalje, a u stranicu ulazi kad se stranica sačuva. */
export function ImagePicker({ name }: { name: string }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const errorId = useId();
  const { field, error } = usePageField(name);
  const [fileError, setFileError] = useState<string>();
  const upload = useMutation({ mutationKey: queryKeys.publicPages.uploadImage, mutationFn: uploadImage });
  // Blok se može pomjeriti dok slanje traje, pa slika ide na njegovo trenutno mjesto.
  const setImage = useRef(field.onChange);
  useEffect(() => {
    setImage.current = field.onChange;
  });
  const image: PageImage | null = field.value;
  const message = fileError ?? (upload.error ? getApiErrorMessage(upload.error) : image ? undefined : error);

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
    // Ako blok u međuvremenu nestane, `onSuccess` ovdje se ne poziva.
    upload.mutate(file, { onSuccess: (uploaded) => setImage.current(uploaded) });
  }

  return (
    <div>
      <label
        className={`${BUTTON_STYLE.secondary} cursor-pointer text-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand`}
      >
        <ImageIcon className="size-4" />
        {t(upload.isPending ? "image.uploading" : image ? "image.replace" : "image.choose")}
        <input
          ref={field.ref}
          type="file"
          accept={IMAGE_UPLOAD_TYPES.join(",")}
          aria-invalid={Boolean(message)}
          aria-describedby={message && errorId}
          onChange={pickFile}
          className="sr-only"
        />
      </label>
      <p role="status" className="sr-only">
        {upload.isPending ? t("image.uploading") : upload.isSuccess && image ? t("image.uploaded") : ""}
      </p>
      <FieldErrorBox id={errorId} message={message} isLive />
    </div>
  );
}
