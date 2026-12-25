import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import type { BlockData } from "@shared/validation/pageBlock.schema";
import { queryKeys } from "../../../api/queryKeys";
import { Field } from "../../../components/form/Field";
import { INPUT_STYLE } from "../../../components/form/inputStyles";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { QuizFill } from "../../quizzes/page/QuizFill";
import { fetchQuizOptions } from "../../quizzes/quizzes.api";
import { HeadingSection, useContentHeadingTag } from "../content/HeadingLevel";
import { EDITOR_BOX_STYLE } from "../editor/editorStyles";
import { useIsEditing, useIsPreview, usePageValue } from "../editor/PageContentContext";
import { usePageField } from "../editor/usePageField";
import type { BlockViewProps } from "./blockViews";

/** Dodir i tastatura u pregledu ne rade ništa; React 18 atribut `inert` još ne poznaje kao svoj. */
const INERT = { inert: "" };

export function QuizBlock({ name }: BlockViewProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZ_PAGE);
  const isEditing = useIsEditing();
  const isPreview = useIsPreview();
  const { slug } = usePageValue<BlockData["quiz"]>(name);
  const Heading = useContentHeadingTag();
  return (
    <div className="mx-auto w-full max-w-140 space-y-3">
      {isEditing && <QuizSelect name={name} />}
      {slug === "" ? (
        <p className="rounded-panel border-2 border-dashed border-field p-6 text-center text-muted">{t("block.none")}</p>
      ) : (
        <div {...(isEditing || isPreview ? INERT : {})}>
          <HeadingSection>
            <QuizFill
              key={slug}
              slug={slug}
              renderTitle={(title) => <Heading className="font-heading text-xl font-bold wrap-anywhere">{title}</Heading>}
              notFound={<p className="rounded-panel border border-divider bg-card p-6 text-center">{t("unavailable")}</p>}
            />
          </HeadingSection>
        </div>
      )}
    </div>
  );
}

/** Nude se samo objavljeni kvizovi. */
function QuizSelect({ name }: { name: string }) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZ_PAGE);
  const { field: slugField, error } = usePageField(`${name}.slug`);
  const { field: titleField } = usePageField(`${name}.title`);
  const options = useQuery({ queryKey: queryKeys.quizzes.options, queryFn: fetchQuizOptions });
  const slug: string = slugField.value;

  if (!options.data) {
    return options.error ? <LoadError error={options.error} onRetry={() => void options.refetch()} /> : <LoadingState />;
  }
  const quizzes = options.data;
  const isMissing = slug !== "" && !quizzes.some((quiz) => quiz.slug === slug);
  return (
    <div className={EDITOR_BOX_STYLE}>
      <Field
        label={t("block.field")}
        error={error}
        description={quizzes.length === 0 && <p className="text-hint text-muted">{t("block.noOptions")}</p>}
      >
        {(control) => (
          <select
            {...control}
            {...slugField}
            aria-required="true"
            onChange={({ target }) => {
              slugField.onChange(target.value);
              titleField.onChange(quizzes.find((quiz) => quiz.slug === target.value)?.title ?? "");
            }}
            className={INPUT_STYLE}
          >
            <option value="">{t("block.choose")}</option>
            {isMissing && <option value={slug}>{t("block.missing", { title: titleField.value })}</option>}
            {quizzes.map((quiz) => (
              <option key={quiz.slug} value={quiz.slug}>
                {quiz.title}
              </option>
            ))}
          </select>
        )}
      </Field>
    </div>
  );
}
