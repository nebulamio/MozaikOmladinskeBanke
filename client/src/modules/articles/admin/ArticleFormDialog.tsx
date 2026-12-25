import { useEffect } from "react";
import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import { ARTICLE_SHORT_DESCRIPTION_MAX_LENGTH, ARTICLE_TITLE_MAX_LENGTH, articlePath } from "@shared/constants/article.const";
import { SLUG_MAX_LENGTH } from "@shared/constants/slug.const";
import { dashedSlug } from "@shared/text/slug";
import { Field } from "../../../components/form/Field";
import { FormDialog } from "../../../components/form/FormDialog";
import { SelectInput } from "../../../components/form/SelectInput";
import { TextArea } from "../../../components/form/TextArea";
import { TextInput } from "../../../components/form/TextInput";
import { tidySlug } from "../../../components/form/tidySlug";
import { useFollowingSlug } from "../../../components/form/useFollowingSlug";
import { useLeaveGuard } from "../../../components/ui/useLeaveGuard";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useScreenTexts } from "../../access/useScreenTexts";
import { ImageField } from "../../images/ImageField";
import { useIsImageUploading } from "../../images/useImageUpload";
import { ArticleCategoryField } from "./ArticleCategoryField";
import type { ArticleForm } from "./useArticleForm";
import { useStatusOptions } from "./useStatusOptions";

interface ArticleFormDialogProps {
  title: string;
  articleForm: ArticleForm;
  isNew: boolean;
  onClose: () => void;
}

export function ArticleFormDialog({ title, articleForm, isNew, onClose }: ArticleFormDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.ARTICLES);
  const { title: screenTitle } = useScreenTexts(SCREEN.ARTICLES);
  const statusOptions = useStatusOptions();
  const { form, submit, errorOf, isPending, alertMessage } = articleForm;
  const { register, control } = form;
  const slug = useWatch({ control, name: "slug" });
  // Slika u članak ulazi tek kad se pošalje do kraja.
  const isUploading = useIsImageUploading();
  const followTitle = useFollowingSlug(form, dashedSlug);

  const { setHasChanges, leave, question } = useLeaveGuard();
  const { isDirty } = form.formState;
  useEffect(() => setHasChanges(isDirty), [isDirty, setHasChanges]);

  return (
    <>
      <FormDialog
        title={title}
        eyebrow={screenTitle}
        onSubmit={(event) => {
          tidySlug(form);
          return submit(event);
        }}
        isPending={isPending}
        isLoading={isUploading}
        alertMessage={alertMessage}
        className="grid gap-5 sm:grid-cols-2"
        onClose={() => leave(onClose)}
      >
        <Field label={t("field.title")} error={errorOf("title")} className="sm:col-span-full">
          {(field) => (
            <TextInput
              {...field}
              autoComplete="off"
              readOnly={isPending}
              maxLength={ARTICLE_TITLE_MAX_LENGTH}
              {...register("title", { onChange: (event) => isNew && followTitle(event.target.value) })}
            />
          )}
        </Field>
        <Field
          label={t("field.slug")}
          error={errorOf("slug")}
          description={slug && <p className="text-hint wrap-anywhere text-muted">{articlePath(slug)}</p>}
          className="sm:col-span-full"
        >
          {(field) => (
            <TextInput
              {...field}
              autoComplete="off"
              readOnly={isPending}
              maxLength={SLUG_MAX_LENGTH}
              {...register("slug", { onBlur: () => tidySlug(form) })}
            />
          )}
        </Field>
        <Field
          label={t("field.shortDescription")}
          error={errorOf("shortDescription")}
          isRequired={false}
          className="sm:col-span-full"
        >
          {(field) => (
            <TextArea
              {...field}
              readOnly={isPending}
              maxLength={ARTICLE_SHORT_DESCRIPTION_MAX_LENGTH}
              {...register("shortDescription")}
            />
          )}
        </Field>
        <ImageField control={control} name="image" label={t("field.image")} error={errorOf("image")} />
        <Field label={t("field.status")} error={errorOf("status")}>
          {(field) => <SelectInput {...field} options={statusOptions} {...register("status")} />}
        </Field>
        <ArticleCategoryField articleForm={articleForm} />
      </FormDialog>
      {question}
    </>
  );
}
