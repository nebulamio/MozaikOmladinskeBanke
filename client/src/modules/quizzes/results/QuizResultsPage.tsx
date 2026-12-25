import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import { queryKeys } from "../../../api/queryKeys";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ScreenPage } from "../../access/ScreenPage";
import { fetchSubmissionQuizzes } from "../quizzes.api";
import { QuizResults } from "./QuizResults";

export function QuizResultsPage() {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const { data: quizzes, error, refetch } = useQuery({
    queryKey: queryKeys.quizResults.quizzes,
    queryFn: fetchSubmissionQuizzes,
  });
  // Ekran se otvara s prvim kvizom iz izbora.
  const first = quizzes?.[0];
  return (
    <ScreenPage screen={SCREEN.QUIZ_RESULTS}>
      {quizzes && first ? (
        <QuizResults quizzes={quizzes} firstQuiz={first} />
      ) : quizzes ? (
        <p className="p-6 text-center text-muted">{t("submission.noQuizzes")}</p>
      ) : error ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : (
        <LoadingState />
      )}
    </ScreenPage>
  );
}
