import { useId, useRef, useState } from "react";
import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { APP_NAME } from "@shared/constants/app.const";
import { PAGE_TEXT_MAX_LENGTH } from "@shared/constants/publicPage.const";
import { getTabTitle, type PageDefaults } from "@shared/pages/pageTitle";
import { EMPTY_PAGE_SEO, pageSeoSchema, type PageSeo } from "@shared/validation/pageSeo.schema";
import { Field } from "../../../components/form/Field";
import { TextArea } from "../../../components/form/TextArea";
import { TextInput } from "../../../components/form/TextInput";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { SectionTitle } from "../../../components/ui/SectionTitle";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { PageImageView } from "../../images/PageImageView";
import { DraftDialog } from "./DraftDialog";
import { ImagePicker } from "./ImagePicker";
import { usePageField } from "./usePageField";

const { SEO_TITLE, SEO_DESCRIPTION, SOCIAL_DESCRIPTION } = PAGE_TEXT_MAX_LENGTH;

const seoFormSchema = z.object({ seo: pageSeoSchema });

interface SeoDialogProps {
  seo: PageSeo;
  /** Važe dok se ovdje ne upišu drugi. */
  defaults: PageDefaults;
  onApply: (seo: PageSeo) => void;
  onClose: () => void;
}

/** Kako stranica izgleda u pretraživaču i kad se link podijeli na društvenoj mreži. */
export function SeoDialog({ seo, defaults, onApply, onClose }: SeoDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <DraftDialog
      title={t("seo.title")}
      schema={seoFormSchema}
      defaultValues={{ seo }}
      leaveText={t("seo.leaveText")}
      onApply={(values) => onApply(values.seo)}
      onClose={onClose}
    >
      <SeoFields defaults={defaults} />
    </DraftDialog>
  );
}

function SeoFields({ defaults }: { defaults: PageDefaults }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const { title, description } = useWatch<{ seo: PageSeo }, "seo">({ name: "seo" });
  return (
    <div className="max-w-page space-y-6">
      <section className="space-y-4">
        <SectionTitle>{t("seo.search")}</SectionTitle>
        <SeoText
          name="seo.title"
          label={t("seo.searchTitle")}
          maxLength={SEO_TITLE}
          placeholder={getTabTitle(EMPTY_PAGE_SEO, defaults.title)}
        />
        <SeoText
          name="seo.description"
          label={t("seo.searchDescription")}
          maxLength={SEO_DESCRIPTION}
          placeholder={defaults.description}
          isMultiline
        />
      </section>
      <section className="space-y-4">
        <SectionTitle>{t("seo.social")}</SectionTitle>
        <SeoText
          name="seo.socialTitle"
          label={t("seo.socialTitle")}
          maxLength={SEO_TITLE}
          placeholder={title || (defaults.title ?? APP_NAME)}
        />
        <SeoText
          name="seo.socialDescription"
          label={t("seo.socialDescription")}
          maxLength={SOCIAL_DESCRIPTION}
          placeholder={description || defaults.description}
          isMultiline
        />
        <SocialImage name="seo.image" />
      </section>
    </div>
  );
}

interface SeoTextProps {
  name: string;
  label: string;
  maxLength: number;
  /** Šta važi dok je polje prazno. */
  placeholder: string;
  isMultiline?: boolean;
}

function SeoText({ name, label, maxLength, placeholder, isMultiline = false }: SeoTextProps) {
  const { field, error } = usePageField(name);
  const Input = isMultiline ? TextArea : TextInput;
  const length = `${String(field.value).length} / ${maxLength}`;
  return (
    <Field label={label} error={error} isRequired={false} description={<p className="text-hint text-muted">{length}</p>}>
      {(control) => <Input {...control} {...field} aria-required={false} placeholder={placeholder} />}
    </Field>
  );
}

function SocialImage({ name }: { name: string }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const { field } = usePageField(name);
  const group = useRef<HTMLDivElement>(null);
  const labelId = useId();
  const [isRemoved, setIsRemoved] = useState(false);
  const image: PageSeo["image"] = field.value;

  function removeImage(): void {
    field.onChange(null);
    setIsRemoved(true);
    // Dugme nestaje, pa fokus prelazi na izbor slike.
    group.current?.querySelector<HTMLElement>("input[type=file]")?.focus();
  }

  return (
    <div ref={group} role="group" aria-labelledby={labelId} className="space-y-2">
      <p id={labelId} className="font-semibold">
        {t("seo.image")}
      </p>
      {image && <PageImageView image={image} alt="" className="h-auto max-h-60 w-auto max-w-full rounded-panel" />}
      <div className="flex flex-wrap items-start gap-2">
        <ImagePicker name={name} />
        {image && (
          <button type="button" onClick={removeImage} className={`${BUTTON_STYLE.secondary} text-sm`}>
            {t("seo.removeImage")}
          </button>
        )}
      </div>
      <p role="status" className="sr-only">
        {isRemoved && !image ? t("seo.imageRemoved") : ""}
      </p>
    </div>
  );
}
