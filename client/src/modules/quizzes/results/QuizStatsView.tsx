import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import type { QuizQuestionStats } from "@shared/api/quizContract";
import { QUIZ_QUESTION_TYPE } from "@shared/constants/quiz.const";
import type { QuizSubmissionFilter } from "@shared/validation/quizQuery.schema";
import { queryKeys } from "../../../api/queryKeys";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fetchQuizStats } from "../quizzes.api";

/** Po pitanju: koliko je osoba odgovorilo i kako su izbori raspoređeni. */
export function QuizStatsView({ filter }: { filter: Partial<QuizSubmissionFilter> }) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const { data, error, refetch } = useQuery({
    queryKey: queryKeys.quizResults.stats(filter),
    queryFn: () => fetchQuizStats(filter),
    placeholderData: keepPreviousData,
  });

  // Uz novi filter ostaju stari brojevi, pa greška mora zamijeniti sadržaj.
  if (error) return <LoadError error={error} onRetry={() => void refetch()} />;
  if (!data) return <LoadingState />;
  if (data.submissionCount === 0) {
    return (
      <p role="status" className="p-6 text-center text-muted">
        {t("stats.empty")}
      </p>
    );
  }
  return (
    <div className="p-3.5">
      <p role="status" className="mb-3 font-semibold">
        {t("stats.total", { count: data.submissionCount })}
      </p>
      <ol className="grid gap-3">
        {data.questions.map((question, index) => (
          <QuestionStats key={question.id} question={question} number={index + 1} total={data.questions.length} />
        ))}
      </ol>
    </div>
  );
}

function QuestionStats({ question, number, total }: { question: QuizQuestionStats; number: number; total: number }) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const { stepTitle, text, type, answeredCount, answers } = question;
  const percentOf = (count: number) => (answeredCount === 0 ? 0 : Math.round((count / answeredCount) * 100));
  return (
    <li className="rounded-panel border border-divider bg-row p-3.5">
      <p className="text-hint wrap-anywhere text-muted">
        {t("stats.question", { number, total })} · {stepTitle}
      </p>
      <div className="flex items-start justify-between gap-4">
        <p className="min-w-0 font-semibold wrap-anywhere whitespace-pre-line">{text}</p>
        <p className="shrink-0 text-hint text-muted">{t("stats.answered", { count: answeredCount })}</p>
      </div>
      {type === QUIZ_QUESTION_TYPE.TEXT ? (
        <p className="mt-2 text-muted">{t("stats.freeText")}</p>
      ) : answers.length === 0 ? (
        <p className="mt-2 text-muted">{t("stats.noAnswers")}</p>
      ) : (
        <ul className="mt-3 grid gap-2.5">
          {answers.map(({ id, text: answerText, count }) => (
            <li key={id}>
              <p className="flex items-baseline justify-between gap-4">
                <span className="min-w-0 wrap-anywhere">{answerText}</span>
                <span className="shrink-0 whitespace-nowrap text-muted">
                  {t("stats.share", { count, percent: percentOf(count) })}
                </span>
              </p>
              <div aria-hidden="true" className="mt-1 h-2 overflow-hidden rounded-chip bg-soft">
                <div className="h-full rounded-chip bg-brand-strong" style={{ width: `${percentOf(count)}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
