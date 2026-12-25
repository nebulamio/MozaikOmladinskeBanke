import { useId, useRef, useState } from "react";
import { useController } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { IMAGE_UPLOAD_TYPES } from "@shared/constants/image.const";
import { FieldError } from "../../../components/form/FieldLabel";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { ImageIcon, TrashIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { PageImageView } from "../../public-pages/content/PageImageView";
import { useImageUpload } from "../../images/useImageUpload";
import type { CallForm } from "./useCallForm";

/** Slika poziva: šalje se odmah po izboru, a uz poziv se upisuje kad se forma sačuva. */
export function CallImageField({ callForm }: { callForm: CallForm }) {
  const { t } = useTranslation(I18N_NAMESPACE.CALLS);
  const labelId = useId();
  const errorId = useId();
  const { field } = useController({ control: callForm.form.control, name: "image" });
  const [isRemoved, setIsRemoved] = useState(false);
  const upload = useImageUpload((uploaded) => {
    setIsRemoved(false);
    field.onChange(uploaded);
  });
  const input = useRef<HTMLInputElement | null>(null);
  const image = field.value;
  const error = upload.error ?? callForm.errorOf("image");

  function remove(): void {
    field.onChange(null);
    setIsRemoved(true);
    // Dugme nestaje zajedno sa slikom, pa fokus prelazi na izbor nove.
    input.current?.focus();
  }

  return (
    <div role="group" aria-labelledby={labelId} className="flex min-w-0 flex-col gap-1.5 sm:col-span-full">
      <p id={labelId} className="font-semibold">
        {t("field.image")}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {image && (
          <PageImageView image={image} alt={t("image.preview")} className="h-24 w-40 rounded-field object-cover" />
        )}
        <label
          className={`${BUTTON_STYLE.secondary} cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand`}
        >
          <ImageIcon className="size-4" />
          {t(upload.isPending ? "image.uploading" : image ? "image.replace" : "image.choose")}
          <input
            ref={(element) => {
              input.current = element;
              field.ref(element);
            }}
            type="file"
            accept={IMAGE_UPLOAD_TYPES.join(",")}
            aria-invalid={Boolean(error)}
            aria-describedby={error && errorId}
            onChange={upload.pickFile}
            className="sr-only"
          />
        </label>
        {image && (
          <button type="button" onClick={remove} className={BUTTON_STYLE.secondary}>
            <TrashIcon />
            {t("image.remove")}
          </button>
        )}
      </div>
      <p role="status" className="sr-only">
        {upload.isPending ? t("image.uploading") : isRemoved ? t("image.removed") : upload.isSuccess && image ? t("image.uploaded") : ""}
      </p>
      <div role="alert">
        <FieldError id={errorId} message={error} />
      </div>
    </div>
  );
}
