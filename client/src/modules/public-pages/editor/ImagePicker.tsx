import { useEffect, useId, useRef } from "react";
import { useTranslation } from "react-i18next";
import { IMAGE_UPLOAD_TYPES } from "@shared/constants/image.const";
import type { PageImage } from "@shared/validation/pageBlock.schema";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { ImageIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { FieldErrorBox } from "./FieldErrorBox";
import { useImageUpload } from "../../images/useImageUpload";
import { usePageField } from "./usePageField";

/** Dugme za izbor slike; slika se odmah šalje, a u stranicu ulazi kad se stranica sačuva. */
export function ImagePicker({ name }: { name: string }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const errorId = useId();
  const { field, error } = usePageField(name);
  // Blok se može pomjeriti dok slanje traje, pa slika ide na njegovo trenutno mjesto.
  const setImage = useRef(field.onChange);
  useEffect(() => {
    setImage.current = field.onChange;
  });
  const upload = useImageUpload((uploaded) => setImage.current(uploaded));
  const image: PageImage | null = field.value;
  const message = upload.error ?? (image ? undefined : error);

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
          onChange={upload.pickFile}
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
