import { useTranslation } from "react-i18next";
import type { QuizOutcome } from "@shared/api/quizContract";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

/** Naziv i opis rezultata; bez rezultata se ne prikazuje. */
export function ResultBox({ outcome: { resultName, resultDescription } }: { outcome: QuizOutcome }) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZ_PAGE);
  if (resultName === null) return null;
  return (
    <div className="rounded-field border border-divider bg-surface px-4 py-3.5">
      <p className="text-hint text-muted">{t("done.result")}</p>
      <p className="font-heading text-lg font-bold wrap-anywhere">{resultName}</p>
      {resultDescription && <p className="mt-1 wrap-anywhere whitespace-pre-line">{resultDescription}</p>}
    </div>
  );
}
