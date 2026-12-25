import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import type { PublicQuiz, QuizEmailCheck, QuizOutcome } from "@shared/api/quizContract";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { withReturnPath } from "../../auth/useReturnAfterSignIn";
import { QuizQuestions } from "./QuizQuestions";
import { AlreadyCompleted, BankStep, EmailStep } from "./QuizStartSteps";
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
}

/** Redom: već popunjen, banka ili email, pitanja, rezultat. */
export function QuizFlow({ slug, quiz, isSignedIn }: QuizFlowProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZ_PAGE);
  const [, navigate] = useLocation();
  const path = useCurrentPath();
  const { banks, lastSubmission } = quiz;
  const [visitorEmail, setVisitorEmail] = useState<string | null>(null);

  function getStartStage(): Stage {
    if (!isSignedIn) return { kind: "email" };
    return banks ? { kind: "bank" } : { kind: "questions", bankId: null, email: null };
  }
  const [stage, setStage] = useState<Stage>(() => (lastSubmission ? { kind: "already" } : getStartStage()));

  // Dugme koje je dovelo do novog koraka nestaje, pa fokus ide na sam korak; pri otvaranju ostaje gdje jeste.
  const container = useRef<HTMLDivElement>(null);
  const hasMoved = useRef(false);
  useEffect(() => {
    if (!hasMoved.current) return;
    container.current?.focus({ preventScroll: true });
    container.current?.scrollIntoView({ block: "nearest" });
  }, [stage]);

  function moveTo(next: Stage): void {
    hasMoved.current = true;
    setStage(next);
  }

  function handleEmail(email: string, { hasAccount, hasSubmission }: QuizEmailCheck): void {
    // Prijava dobija email kroz stanje historije, da lični podatak ne stoji u adresi.
    if (hasAccount) return navigate(withReturnPath(CLIENT_ROUTE.SIGN_IN, path), { state: { email } });
    setVisitorEmail(email);
    moveTo(hasSubmission ? { kind: "already" } : { kind: "questions", bankId: null, email });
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
        return <BankStep banks={banks ?? []} onChosen={(bankId) => moveTo({ kind: "questions", bankId, email: null })} />;
      case "email":
        return <EmailStep slug={slug} onChecked={handleEmail} />;
      case "questions":
        return (
          <QuizQuestions
            slug={slug}
            steps={quiz.steps}
            bankId={stage.bankId}
            email={stage.email}
            onDone={(outcome) => moveTo({ kind: "done", outcome })}
          />
        );
      case "done":
        return (
          <>
            <div>
              <p className="font-heading text-lg font-bold">{t("done.title")}</p>
              <p className="text-muted">{t("done.text")}</p>
            </div>
            <ResultBox outcome={stage.outcome} />
          </>
        );
    }
  }

  return (
    <div ref={container} tabIndex={-1} className="grid scroll-mt-24 gap-5 outline-none">
      {renderStage()}
    </div>
  );
}
