import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import { ARTICLE_CATEGORY_DESCRIPTION_MAX_LENGTH, ARTICLE_CATEGORY_NAME_MAX_LENGTH } from "@shared/constants/article.const";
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
import { CategoryIconField } from "./CategoryIconField";
import type { CategoryForm } from "./useCategoryForm";
import { useStatusOptions } from "./useStatusOptions";

interface CategoryFormDialogProps {
  title: string;
  categoryForm: CategoryForm;
  isNew: boolean;
  onClose: () => void;
}

export function CategoryFormDialog({ title, categoryForm, isNew, onClose }: CategoryFormDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.ARTICLES);
  const { title: screenTitle } = useScreenTexts(SCREEN.ARTICLE_CATEGORIES);
  const statusOptions = useStatusOptions();
  const { form, submit, errorOf, isPending, alertMessage } = categoryForm;
  const { register } = form;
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
        alertMessage={alertMessage}
        className="grid gap-5 sm:grid-cols-2"
        onClose={() => leave(onClose)}
      >
        <Field label={t("field.name")} error={errorOf("name")} className="sm:col-span-full">
          {(field) => (
            <TextInput
              {...field}
              autoComplete="off"
              readOnly={isPending}
              maxLength={ARTICLE_CATEGORY_NAME_MAX_LENGTH}
              {...register("name", { onChange: (event) => isNew && followTitle(event.target.value) })}
            />
          )}
        </Field>
        <Field label={t("field.categorySlug")} error={errorOf("slug")} className="sm:col-span-full">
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
        <Field label={t("field.description")} error={errorOf("description")} isRequired={false} className="sm:col-span-full">
          {(field) => (
            <TextArea
              {...field}
              readOnly={isPending}
              maxLength={ARTICLE_CATEGORY_DESCRIPTION_MAX_LENGTH}
              {...register("description")}
            />
          )}
        </Field>
        <CategoryIconField categoryForm={categoryForm} />
        <Field
          label={t("field.sortOrder")}
          error={errorOf("sortOrder")}
          isRequired={false}
          description={<p className="text-hint text-muted">{t("form.sortOrderHint")}</p>}
        >
          {/* Obično polje, jer brojčana tastatura na telefonu nema minus. */}
          {(field) => <TextInput {...field} autoComplete="off" readOnly={isPending} {...register("sortOrder")} />}
        </Field>
        <Field label={t("field.status")} error={errorOf("status")}>
          {(field) => <SelectInput {...field} options={statusOptions} {...register("status")} />}
        </Field>
      </FormDialog>
      {question}
    </>
  );
}
