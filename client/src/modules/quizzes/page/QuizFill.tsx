import { useEffect, useState, type ReactNode } from "react";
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
import { getStepToReview, NO_PROGRESS } from "./answers";
import { clearDraft, getDraft, saveDraft } from "./quizDraft";
import { QuizFlow } from "./QuizFlow";
import { QuizStage } from "./QuizStage";
import { AccountStep, KeptAnswers } from "./QuizStartSteps";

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
  const person = user.data ?? null;
  const [progress, setProgress] = useState(() => getDraft(slug) ?? NO_PROGRESS);
  useEffect(() => clearDraft(slug), [slug]);
  const quiz = useQuery({
    // Uz kviz stiže i zadnja predaja osobe, pa druga osoba ne smije dobiti isti odgovor.
    queryKey: queryKeys.quizzes.publicDetails(slug, person?.id ?? null),
    queryFn: () => fetchPublicQuiz(slug),
    enabled: !user.isPending,
    // Pitanja se ne mijenjaju pod rukom osobi koja popunjava; ako se kviz u međuvremenu izmijeni, server to javi.
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  if (!quiz.data) {
    if (hasErrorKey(quiz.error, ErrorKey.QUIZ.NOT_AVAILABLE)) return notFound;
    return quiz.error ? <LoadError error={quiz.error} onRetry={() => void quiz.refetch()} /> : <LoadingState />;
  }

  const { title, steps, isSignInRequired } = quiz.data;
  const hasQuestions = steps.some(({ questions }) => questions.length > 0);
  const hasAnswers = Object.keys(progress.answers).length > 0;
  const keepAnswers = () => saveDraft(slug, progress);

  /** Odgovori koji u novom kvizu i dalje postoje ostaju, a osoba ide na prvu sekciju kojoj nešto nedostaje. */
  async function reloadQuiz(): Promise<void> {
    const { data } = await quiz.refetch();
    if (data) setProgress(({ answers }) => ({ answers, stepIndex: getStepToReview(data.steps, answers) }));
  }

  return (
    <section className="grid gap-5 rounded-card border border-line bg-card p-4 text-left shadow-sm sm:p-7">
      {renderTitle(title)}
      {!hasQuestions ? (
        <p>{t("empty")}</p>
      ) : person?.mustCompleteProfile || (isSignInRequired && !person) ? (
        <QuizStage label={title} takesFocus={hasAnswers}>
          {hasAnswers && <KeptAnswers />}
          <AccountStep isSignedIn={person !== null} onLeave={keepAnswers} />
        </QuizStage>
      ) : (
        <QuizFlow
          // Druga osoba prolazi prijavu, banku ili email ispočetka, ali odgovori ostaju.
          key={person?.id ?? "visitor"}
          slug={slug}
          quiz={quiz.data}
          isSignedIn={person !== null}
          progress={progress}
          onProgress={setProgress}
          onLeave={keepAnswers}
          onOutdated={reloadQuiz}
          onDone={() => {
            setProgress(NO_PROGRESS);
            void quiz.refetch();
          }}
        />
      )}
    </section>
  );
}
