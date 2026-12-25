import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { hasErrorKey } from "../../../api/apiError";
import { queryKeys } from "../../../api/queryKeys";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useCurrentUser } from "../../auth/useCurrentUser";
import { fetchPublicQuiz } from "../quizzes.api";
import { QuizFlow } from "./QuizFlow";
import { AccountStep } from "./QuizStartSteps";

interface QuizFillProps {
  slug: string;
  /** Naslov je na stranici kviza njen glavni naslov, a u bloku naslov bloka. */
  renderTitle: (title: string) => ReactNode;
  /** Kviz ne postoji ili više nije objavljen. */
  notFound: ReactNode;
}

/** Popunjavanje kviza od početka do rezultata; isto na stranici kviza i u bloku. */
export function QuizFill({ slug, renderTitle, notFound }: QuizFillProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZ_PAGE);
  const user = useCurrentUser();
  const quiz = useQuery({
    queryKey: queryKeys.quizzes.publicDetails(slug),
    queryFn: () => fetchPublicQuiz(slug),
    // Pitanja se ne mijenjaju pod rukom osobi koja popunjava; ako se kviz u međuvremenu izmijeni, server to javi.
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  if (!quiz.data) {
    if (hasErrorKey(quiz.error, ErrorKey.QUIZ.NOT_FOUND)) return notFound;
    return quiz.error ? <LoadError error={quiz.error} onRetry={() => void quiz.refetch()} /> : <LoadingState />;
  }
  if (user.isPending) return <LoadingState />;

  const person = user.data ?? null;
  const { title, steps, isSignInRequired } = quiz.data;
  const hasQuestions = steps.some(({ questions }) => questions.length > 0);

  return (
    <section className="grid gap-5 rounded-card border border-line bg-card p-4 text-left shadow-sm sm:p-7">
      {renderTitle(title)}
      {!hasQuestions ? (
        <p>{t("empty")}</p>
      ) : person?.mustCompleteProfile || (isSignInRequired && !person) ? (
        <AccountStep isSignedIn={person !== null} />
      ) : (
        <QuizFlow key={person?.id ?? "visitor"} slug={slug} quiz={quiz.data} isSignedIn={person !== null} />
      )}
    </section>
  );
}
