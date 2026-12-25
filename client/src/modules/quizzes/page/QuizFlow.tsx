import { useState, type Dispatch, type SetStateAction } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import type { PublicQuiz, QuizEmailCheck, QuizOutcome } from "@shared/api/quizContract";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import { PageNotice } from "../../../components/ui/Alert";
import { getErrorMessage } from "../../../i18n/errorMessage";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { withReturnPath } from "../../auth/useReturnAfterSignIn";
import { useContentHeadingTag } from "../../public-pages/content/HeadingLevel";
import { getFilledSteps, type QuizProgress } from "./answers";
import { QuizQuestions } from "./QuizQuestions";
import { QuizStage } from "./QuizStage";
import { AlreadyCompleted, BankStep, EmailStep, KeptAnswers } from "./QuizStartSteps";
import { ResultBox } from "./ResultBox";
import { useCurrentPath } from "./useCurrentPath";

type Stage =
  | { kind: "already" }
  | { kind: "bank" }
  | { kind: "email" }
  | { kind: "questions"; bankId: number | null; email: string | null }
  | { kind: "done"; outcome: QuizOutcome };

interface QuizFlowProps {
  slug: string;
  quiz: PublicQuiz;
  isSignedIn: boolean;
  progress: QuizProgress;
  onProgress: Dispatch<SetStateAction<QuizProgress>>;
  /** Osoba odlazi na prijavu i vratiće se. */
  onLeave: () => void;
  /** Kviz na serveru više nije ovaj. */
  onOutdated: () => Promise<void>;
  onDone: () => void;
}

/** Redom: već popunjen, banka ili email, pitanja, rezultat. */
export function QuizFlow(props: QuizFlowProps) {
  const { slug, quiz, isSignedIn, progress, onProgress, onLeave, onOutdated, onDone } = props;
  const { t } = useTranslation(I18N_NAMESPACE.QUIZ_PAGE);
  const [, navigate] = useLocation();
  const path = useCurrentPath();
  const Heading = useContentHeadingTag();
  const { banks, lastSubmission } = quiz;
  const hasAnswers = Object.keys(progress.answers).length > 0;
  const [visitorEmail, setVisitorEmail] = useState<string | null>(null);

  function getStartStage(): Stage {
    if (!isSignedIn) return { kind: "email" };
    return banks ? { kind: "bank" } : { kind: "questions", bankId: null, email: null };
  }
  const [chosenStage, setStage] = useState<Stage>(() =>
    lastSubmission && !hasAnswers ? { kind: "already" } : getStartStage(),
  );
  // Uz već date odgovore ovaj korak je zamijenio pitanja; inače fokus pri otvaranju ostaje gdje jeste.
  const [hasMoved, setHasMoved] = useState(hasAnswers);

  // Izabrana banka može nestati iz ponude dok osoba popunjava.
  const isBankGone =
    chosenStage.kind === "questions" && banks !== null && !banks.some(({ id }) => id === chosenStage.bankId);
  const stage: Stage = isBankGone ? { kind: "bank" } : chosenStage;

  function moveTo(next: Stage): void {
    setHasMoved(true);
    setStage(next);
  }

  function handleEmail(email: string, { hasAccount, hasSubmission }: QuizEmailCheck): void {
    if (hasAccount) {
      onLeave();
      // Prijava dobija email kroz stanje historije, da lični podatak ne stoji u adresi.
      return navigate(withReturnPath(CLIENT_ROUTE.SIGN_IN, path), { state: { email } });
    }
    setVisitorEmail(email);
    moveTo(hasSubmission && !hasAnswers ? { kind: "already" } : { kind: "questions", bankId: null, email });
  }

  function getLabel(): string {
    switch (stage.kind) {
      case "already":
        return t("already.title");
      case "bank":
        return t("bank.label");
      case "email":
        return t("email");
      case "questions":
        return getFilledSteps(quiz.steps)[progress.stepIndex]?.title ?? quiz.title;
      case "done":
        return t("done.title");
      default:
        return stage satisfies never;
    }
  }

  function renderStage() {
    switch (stage.kind) {
      case "already":
        return (
          <AlreadyCompleted
            submission={lastSubmission}
            onAgain={() =>
              moveTo(visitorEmail === null ? getStartStage() : { kind: "questions", bankId: null, email: visitorEmail })
            }
          />
        );
      case "bank":
        return (
          <>
            {isBankGone && <PageNotice tone="info">{getErrorMessage(ErrorKey.QUIZ.BANK_NOT_AVAILABLE)}</PageNotice>}
            {hasAnswers && <KeptAnswers />}
            <BankStep banks={banks ?? []} onChosen={(bankId) => moveTo({ kind: "questions", bankId, email: null })} />
          </>
        );
      case "email":
        return (
          <>
            {hasAnswers && <KeptAnswers />}
            <EmailStep slug={slug} onChecked={handleEmail} />
          </>
        );
      case "questions":
        return (
          <QuizQuestions
            slug={slug}
            quiz={quiz}
            bankId={stage.bankId}
            email={stage.email}
            progress={progress}
            onProgress={onProgress}
            onLeave={onLeave}
            onOutdated={onOutdated}
            onDone={(outcome) => {
              moveTo({ kind: "done", outcome });
              onDone();
            }}
          />
        );
      case "done":
        return (
          <>
            <div>
              <Heading className="font-heading text-lg font-bold">{t("done.title")}</Heading>
              <p className="text-muted">{t("done.text")}</p>
            </div>
            <ResultBox outcome={stage.outcome} />
          </>
        );
      default:
        return stage satisfies never;
    }
  }

  return (
    <QuizStage key={stage.kind} label={getLabel()} takesFocus={hasMoved || isBankGone}>
      {renderStage()}
    </QuizStage>
  );
}
