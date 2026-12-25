import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { QUIZ_TITLE_MAX_LENGTH, QUIZ_TYPE, quizPath } from "@shared/constants/quiz.const";
import { SLUG_MAX_LENGTH } from "@shared/constants/slug.const";
import { dashedSlug } from "@shared/text/slug";
import { Checkbox } from "../../../components/form/Checkbox";
import { Field } from "../../../components/form/Field";
import { SelectInput } from "../../../components/form/SelectInput";
import { TextInput } from "../../../components/form/TextInput";
import { tidySlug } from "../../../components/form/tidySlug";
import { useFollowingSlug } from "../../../components/form/useFollowingSlug";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { quizSlugForm } from "./quizSlugForm";
import type { QuizForm } from "./useQuizForm";

interface QuizBasicFieldsProps {
  quizForm: QuizForm;
  /** Novi kviz: adresa stranice prati naslov dok je osoba sama ne promijeni. */
  isNew: boolean;
}

export function QuizBasicFields({ quizForm, isNew }: QuizBasicFieldsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const { form, errorOf, isPending } = quizForm;
  const { register, control } = form;
  const [slug, type] = useWatch({ control, name: ["slug", "type"] });
  const followTitle = useFollowingSlug(quizSlugForm(quizForm), dashedSlug);

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label={t("field.title")} error={errorOf("title")} className="sm:col-span-full">
        {(field) => (
          <TextInput
            {...field}
            autoComplete="off"
            readOnly={isPending}
            maxLength={QUIZ_TITLE_MAX_LENGTH}
            {...register("title", { onChange: (event) => isNew && followTitle(event.target.value) })}
          />
        )}
      </Field>
      <Field label={t("field.type")} error={errorOf("type")}>
        {(field) => (
          <SelectInput
            {...field}
            aria-label={undefined}
            placeholder={t("form.selectType")}
            options={Object.values(QUIZ_TYPE).map((value) => ({ value, label: t(`type.${value}`) }))}
            {...register("type")}
          />
        )}
      </Field>
      <Field
        label={t("field.slug")}
        error={errorOf("slug")}
        isRequired={false}
        description={slug && <p className="text-hint wrap-anywhere text-muted">{quizPath(slug)}</p>}
      >
        {(field) => (
          <TextInput
            {...field}
            aria-required={undefined}
            autoComplete="off"
            readOnly={isPending}
            maxLength={SLUG_MAX_LENGTH}
            {...register("slug", { onBlur: () => tidySlug(quizSlugForm(quizForm)) })}
          />
        )}
      </Field>
      {/* Izbor asistenata i asistentica uvijek traži račun. */}
      {type !== QUIZ_TYPE.RECRUITMENT && (
        <label className="flex min-h-touch cursor-pointer items-center gap-2.5 sm:col-span-full">
          <Checkbox {...register("isAnonymousAllowed")} />
          <span className="min-w-0">{t("field.isAnonymousAllowed")}</span>
        </label>
      )}
    </div>
  );
}
