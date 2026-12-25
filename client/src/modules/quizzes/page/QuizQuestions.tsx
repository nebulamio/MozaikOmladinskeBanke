import { useId, useRef, useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import { flushSync } from "react-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import type { PublicQuiz, PublicQuizQuestion, QuizOutcome } from "@shared/api/quizContract";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { QUIZ_FREE_TEXT_MAX_LENGTH, QUIZ_QUESTION_TYPE } from "@shared/constants/quiz.const";
import { hasErrorKey } from "../../../api/apiError";
import { getApiErrorMessage } from "../../../api/getApiErrorMessage";
import { queryKeys } from "../../../api/queryKeys";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import { FieldError, RequiredLabel } from "../../../components/form/FieldLabel";
import { OptionCard } from "../../../components/form/OptionCard";
import { TextArea } from "../../../components/form/TextArea";
import { Alert } from "../../../components/ui/Alert";
import { BUTTON_STYLE, TEXT_LINK_STYLE } from "../../../components/ui/buttonStyles";
import { getErrorMessage } from "../../../i18n/errorMessage";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { withReturnPath } from "../../auth/useReturnAfterSignIn";
import { useContentHeadingTag } from "../../public-pages/content/HeadingLevel";
import { submitQuiz } from "../quizzes.api";
import {
  answerLetter,
  getAnswer,
  getFilledSteps,
  isUnanswered,
  toSubmittedAnswers,
  type Answer,
  type QuizProgress,
} from "./answers";
import { useCurrentPath } from "./useCurrentPath";

interface QuizQuestionsProps {
  slug: string;
  quiz: PublicQuiz;
  bankId: number | null;
  email: string | null;
  progress: QuizProgress;
  onProgress: Dispatch<SetStateAction<QuizProgress>>;
  /** Osoba odlazi na prijavu i vratiće se. */
  onLeave: () => void;
  /** Kviz na serveru više nije ovaj: učitava novi, a odgovore zadržava. */
  onOutdated: () => Promise<void>;
  onDone: (outcome: QuizOutcome) => void;
}

/** Kviz ili ponuda banaka su izmijenjeni otkad je stranica otvorena. */
const OUTDATED_QUIZ_ERRORS = [ErrorKey.QUIZ.CHANGED_WHILE_FILLING, ErrorKey.QUIZ.BANK_NOT_AVAILABLE];

/** Pitanja sekciju po sekciju; svi odgovori se šalju jednom, na kraju. */
export function QuizQuestions(props: QuizQuestionsProps) {
  const { slug, quiz, bankId, email, progress, onProgress, onLeave, onOutdated, onDone } = props;
  const { t } = useTranslation(I18N_NAMESPACE.QUIZ_PAGE);
  const queryClient = useQueryClient();
  const Heading = useContentHeadingTag();
  const path = useCurrentPath();
  const { answers, stepIndex } = progress;
  const steps = getFilledSteps(quiz.steps);
  const [isChecked, setIsChecked] = useState(false);
  const formElement = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const submission = useMutation({
    mutationFn: () => submitQuiz(slug, { version: quiz.version, bankId, email, answers: toSubmittedAnswers(steps, answers) }),
    onSuccess: onDone,
    onError: async (error) => {
      if (OUTDATED_QUIZ_ERRORS.some((key) => hasErrorKey(error, key))) {
        await onOutdated();
        setIsChecked(true);
      }
      // Sesija je možda istekla ili se osoba prijavila u drugoj kartici; tada se nudi prijava ili email.
      void queryClient.invalidateQueries({ queryKey: queryKeys.auth.currentUser });
    },
  });
  const step = steps[stepIndex];
  if (!step) return null;
  const isLast = stepIndex === steps.length - 1;
  // Brojevi se nastavljaju kroz sekcije.
  const firstNumber = steps.slice(0, stepIndex).reduce((total, { questions }) => total + questions.length, 1);

  function goTo(index: number): void {
    submission.reset();
    flushSync(() => {
      onProgress((current) => ({ ...current, stepIndex: index }));
      setIsChecked(false);
    });
    heading.current?.focus({ preventScroll: true });
    formElement.current?.scrollIntoView({ block: "start" });
  }

  function handleSubmit(event: FormEvent): void {
    event.preventDefault();
    if (submission.isPending) return;
    if (step?.questions.some((question) => isUnanswered(question, answers))) {
      flushSync(() => setIsChecked(true));
      formElement.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
      return;
    }
    if (isLast) submission.mutate();
    else goTo(stepIndex + 1);
  }

  return (
    <form ref={formElement} noValidate onSubmit={handleSubmit} className="grid scroll-mt-24 gap-5">
      <div>
        {steps.length > 1 && (
          <>
            <p className="mb-2 text-hint text-muted">{t("step", { number: stepIndex + 1, total: steps.length })}</p>
            <div aria-hidden="true" className="mb-4 h-1.5 overflow-hidden rounded-chip bg-soft">
              <div
                className="h-full rounded-chip bg-brand-strong motion-safe:transition-[width]"
                style={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }}
              />
            </div>
          </>
        )}
        <Heading ref={heading} tabIndex={-1} className="font-heading text-lg font-bold wrap-anywhere outline-none">
          {step.title}
        </Heading>
      </div>
      {step.questions.map((question, index) => (
        <Question
          key={question.id}
          question={question}
          number={firstNumber + index}
          answer={getAnswer(question, answers)}
          isMissing={isChecked && isUnanswered(question, answers)}
          isDisabled={submission.isPending}
          onChange={(answer) =>
            onProgress((current) => ({ ...current, answers: { ...current.answers, [question.id]: answer } }))
          }
        />
      ))}
      <div>
        <Alert tone="error">{submission.error && getApiErrorMessage(submission.error)}</Alert>
        {hasErrorKey(submission.error, ErrorKey.QUIZ.EMAIL_HAS_ACCOUNT) && (
          <Link
            href={withReturnPath(CLIENT_ROUTE.SIGN_IN, path)}
            state={{ email }}
            onClick={onLeave}
            className={TEXT_LINK_STYLE}
          >
            {t("signIn.action")}
          </Link>
        )}
      </div>
      <div className="flex flex-wrap justify-between gap-2">
        {stepIndex > 0 && (
          <button
            type="button"
            aria-disabled={submission.isPending}
            onClick={() => !submission.isPending && goTo(stepIndex - 1)}
            className={BUTTON_STYLE.secondary}
          >
            {t("back")}
          </button>
        )}
        <button
          type="submit"
          aria-disabled={submission.isPending}
          aria-busy={submission.isPending}
          className={`ml-auto ${BUTTON_STYLE.primary}`}
        >
          {t(isLast ? "finish" : "next")}
        </button>
      </div>
    </form>
  );
}

interface QuestionProps {
  question: PublicQuizQuestion;
  number: number;
  answer: Answer | undefined;
  isMissing: boolean;
  isDisabled: boolean;
  onChange: (answer: Answer) => void;
}

function Question({ question, number, answer, isMissing, isDisabled, onChange }: QuestionProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZ_PAGE);
  const id = useId();
  const errorId = `${id}-error`;
  const text = t("questionNumber", { number, text: question.text });

  if (question.type === QUIZ_QUESTION_TYPE.TEXT) {
    return (
      <div className="grid gap-2">
        <label htmlFor={id} className="font-semibold wrap-anywhere whitespace-pre-line">
          {text}
        </label>
        <TextArea
          id={id}
          value={answer?.text ?? ""}
          readOnly={isDisabled}
          maxLength={QUIZ_FREE_TEXT_MAX_LENGTH}
          placeholder={t("textPlaceholder")}
          onChange={({ target }) => onChange({ answerId: null, text: target.value })}
        />
      </div>
    );
  }
  return (
    <fieldset aria-describedby={isMissing ? errorId : undefined} className="min-w-0">
      <legend className="mb-2 font-semibold wrap-anywhere whitespace-pre-line">
        {question.answers.length > 0 ? <RequiredLabel>{text}</RequiredLabel> : text}
      </legend>
      <div className="grid gap-2">
        {question.answers.map((option, index) => (
          <OptionCard
            key={option.id}
            type="radio"
            name={id}
            label={t("answerLetter", { letter: answerLetter(index), text: option.text })}
            checked={answer?.answerId === option.id}
            aria-invalid={isMissing}
            aria-describedby={isMissing ? errorId : undefined}
            onChange={() => !isDisabled && onChange({ answerId: option.id, text: null })}
          />
        ))}
        <FieldError id={errorId} message={isMissing ? getErrorMessage(ErrorKey.VALIDATION.QUIZ_ANSWER_REQUIRED) : undefined} />
      </div>
    </fieldset>
  );
}
