import { useId, useRef, useState } from "react";
import { useController, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { IMAGE_UPLOAD_TYPES } from "@shared/constants/image.const";
import type { PageImage } from "@shared/validation/pageBlock.schema";
import { FieldError } from "../../components/form/FieldLabel";
import { BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { ImageIcon, TrashIcon } from "../../components/ui/icons";
import { PageImageView } from "./PageImageView";
import { useImageUpload } from "./useImageUpload";

const PREVIEW_FIT_STYLE = { cover: "object-cover", contain: "border border-divider bg-card object-contain p-1" } as const;

interface ImageFieldProps<TValues extends FieldValues, TTransformed> {
  /** Polje čija je vrijednost `PageImage | null`. */
  control: Control<TValues, unknown, TTransformed>;
  name: FieldPath<TValues>;
  label: string;
  error: string | undefined;
  /** `contain` pokazuje cijelu sliku, npr. logo; inače slika popuni okvir. */
  fit?: keyof typeof PREVIEW_FIT_STYLE;
}

/** Izbor slike u formi: slika se šalje odmah, a uz zapis se upisuje kad se forma sačuva. */
export function ImageField<TValues extends FieldValues, TTransformed>(props: ImageFieldProps<TValues, TTransformed>) {
  const { control, name, label, fit = "cover" } = props;
  const { t } = useTranslation();
  const labelId = useId();
  const errorId = useId();
  const { field } = useController({ control, name });
  const [isRemoved, setIsRemoved] = useState(false);
  const upload = useImageUpload((uploaded) => {
    setIsRemoved(false);
    field.onChange(uploaded);
  });
  const input = useRef<HTMLInputElement | null>(null);
  const image: PageImage | null = field.value;
  const error = upload.error ?? props.error;

  function remove(): void {
    field.onChange(null);
    setIsRemoved(true);
    // Dugme nestaje zajedno sa slikom, pa fokus prelazi na izbor nove.
    input.current?.focus();
  }

  return (
    <div role="group" aria-labelledby={labelId} className="flex min-w-0 flex-col gap-1.5 sm:col-span-full">
      <p id={labelId} className="font-semibold">
        {label}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {image && (
          <PageImageView image={image} alt={t("image.preview")} className={`h-24 w-40 rounded-field ${PREVIEW_FIT_STYLE[fit]}`} />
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
