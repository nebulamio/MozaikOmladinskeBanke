import { useTranslation } from "react-i18next";
import type { QuizSubmissionListItem } from "@shared/api/quizContract";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ResultTypeTag } from "../admin/QuizTags";

/** Naziv rezultata i njegov tip, ako ga ima. */
export function SubmissionResult({ result }: Pick<QuizSubmissionListItem, "result">) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  if (result === null) return <span className="text-muted">{t("submission.noResult")}</span>;
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5 max-md:justify-end">
      <span className="min-w-0 wrap-anywhere">{result.name}</span>
      {result.type && <ResultTypeTag type={result.type} />}
    </span>
  );
}
