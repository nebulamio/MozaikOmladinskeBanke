import type { PublicQuiz, PublicQuizQuestion } from "@shared/api/quizContract";
import { QUIZ_QUESTION_TYPE } from "@shared/constants/quiz.const";
import type { SubmittedAnswer } from "@shared/validation/quizSubmission.schema";

export type Answer = Pick<SubmittedAnswer, "answerId" | "text">;
/** Odgovori po ID-u pitanja. */
export type Answers = Readonly<Record<number, Answer | undefined>>;

/** Obavezan je samo izbor koji ima ponuđene odgovore. */
export function isUnanswered({ id, type, answers: options }: PublicQuizQuestion, answers: Answers): boolean {
  return type === QUIZ_QUESTION_TYPE.SINGLE && options.length > 0 && !answers[id]?.answerId;
}

/** Svako pitanje ide u predaju, i ono bez odgovora. */
export function toSubmittedAnswers(steps: PublicQuiz["steps"], answers: Answers): SubmittedAnswer[] {
  return steps.flatMap(({ questions }) =>
    questions.map(({ id }) => ({ questionId: id, answerId: answers[id]?.answerId ?? null, text: answers[id]?.text ?? null })),
  );
}

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** A, B, … Z, AA, AB, …; pitanje može imati i više odgovora nego što ima slova. */
export function answerLetter(index: number): string {
  const last = LETTERS.charAt(index % LETTERS.length);
  return index < LETTERS.length ? last : answerLetter(Math.floor(index / LETTERS.length) - 1) + last;
}
