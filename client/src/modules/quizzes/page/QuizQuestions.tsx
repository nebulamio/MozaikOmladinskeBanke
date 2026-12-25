import { useId, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import type { PublicQuiz, PublicQuizQuestion, QuizOutcome } from "@shared/api/quizContract";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { QUIZ_FREE_TEXT_MAX_LENGTH, QUIZ_QUESTION_TYPE } from "@shared/constants/quiz.const";
import { getApiErrorMessage } from "../../../api/getApiErrorMessage";
import { queryKeys } from "../../../api/queryKeys";
import { FieldError, RequiredLabel } from "../../../components/form/FieldLabel";
import { OptionCard } from "../../../components/form/OptionCard";
import { TextArea } from "../../../components/form/TextArea";
import { Alert } from "../../../components/ui/Alert";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { getErrorMessage } from "../../../i18n/errorMessage";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useContentHeadingTag } from "../../public-pages/content/HeadingLevel";
import { submitQuiz } from "../quizzes.api";
import { answerLetter, isUnanswered, toSubmittedAnswers, type Answer, type Answers } from "./answers";

interface QuizQuestionsProps {
  slug: string;
  steps: PublicQuiz["steps"];
  bankId: number | null;
  email: string | null;
  onDone: (outcome: QuizOutcome) => void;
}

/** Pitanja sekciju po sekciju; svi odgovori se šalju jednom, na kraju. */
export function QuizQuestions({ slug, steps: allSteps, bankId, email, onDone }: QuizQuestionsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZ_PAGE);
  const queryClient = useQueryClient();
  const Heading = useContentHeadingTag();
  const steps = allSteps.filter(({ questions }) => questions.length > 0);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [isChecked, setIsChecked] = useState(false);
  const formElement = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const submission = useMutation({
    mutationFn: () => submitQuiz(slug, { bankId, email, answers: toSubmittedAnswers(steps, answers) }),
    onSuccess: async (outcome) => {
      onDone(outcome);
      await queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.publicDetails(slug) });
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
      setStepIndex(index);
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
          answer={answers[question.id]}
          isMissing={isChecked && isUnanswered(question, answers)}
          isDisabled={submission.isPending}
          onChange={(answer) => setAnswers((current) => ({ ...current, [question.id]: answer }))}
        />
      ))}
      <Alert tone="error">{submission.error && getApiErrorMessage(submission.error)}</Alert>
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
