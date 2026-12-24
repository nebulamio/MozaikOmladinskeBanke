import { useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { PageImage } from "@shared/validation/pageBlock.schema";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { PageImageView } from "../../public-pages/content/PageImageView";
import { ImagePicker } from "../../public-pages/editor/ImagePicker";
import { usePageField } from "../../public-pages/editor/usePageField";

interface FooterImageSlotProps {
  /** Putanja do slike u sadržaju stranice. */
  name: string;
  /** Širina ekrana za koju slika važi. */
  label: string;
  /** Šta posjetilac vidi dok slike nema. */
  emptyText: string;
}

/** Jedna od tri slike trake na dnu: pregled, izbor i uklanjanje. */
export function FooterImageSlot({ name, label, emptyText }: FooterImageSlotProps) {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_PAGE);
  const { field } = usePageField(name);
  const group = useRef<HTMLLIElement>(null);
  const labelId = useId();
  const [isRemoved, setIsRemoved] = useState(false);
  const image: PageImage | null = field.value;

  function removeImage(): void {
    field.onChange(null);
    setIsRemoved(true);
    // Dugme nestaje, pa fokus prelazi na izbor slike.
    group.current?.querySelector<HTMLElement>("input[type=file]")?.focus();
  }

  return (
    <li
      ref={group}
      role="group"
      aria-labelledby={labelId}
      className="flex min-w-0 flex-col items-center gap-2.5 rounded-panel border border-divider bg-card p-3"
    >
      <p id={labelId} className="font-semibold">
        {label}
      </p>
      {image ? (
        <PageImageView image={image} alt="" className="h-auto max-h-30 w-auto max-w-full" />
      ) : (
        <p className="text-hint text-muted">{emptyText}</p>
      )}
      <div className="mt-auto flex flex-wrap items-start justify-center gap-2">
        <ImagePicker name={name} />
        {image && (
          <button type="button" onClick={removeImage} className={`${BUTTON_STYLE.secondary} text-sm`}>
            {t("footer.removeImage")}
          </button>
        )}
      </div>
      <p role="status" className="sr-only">
        {isRemoved && !image ? t("footer.imageRemoved") : ""}
      </p>
    </li>
  );
}
