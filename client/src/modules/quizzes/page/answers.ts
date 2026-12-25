import type { PublicQuiz, PublicQuizQuestion } from "@shared/api/quizContract";
import { QUIZ_QUESTION_TYPE } from "@shared/constants/quiz.const";
import type { SubmittedAnswer } from "@shared/validation/quizSubmission.schema";

export type Answer = Pick<SubmittedAnswer, "answerId" | "text">;
/** Odgovori po ID-u pitanja. */
export type Answers = Readonly<Record<number, Answer | undefined>>;

/** Dokle je osoba stigla; drži se iznad koraka, da ga prijava, odjava i izmjena kviza ne obrišu. */
export interface QuizProgress {
  answers: Answers;
  stepIndex: number;
}
export const NO_PROGRESS: QuizProgress = { answers: {}, stepIndex: 0 };

type Steps = PublicQuiz["steps"];

/** Sekcija bez pitanja se ne prikazuje. */
export const getFilledSteps = (steps: Steps): Steps => steps.filter(({ questions }) => questions.length > 0);

/** Odgovor koji kviz i dalje prima: poslije izmjene kviza izabran odgovor više ne mora postojati. */
export function getAnswer({ id, type, answers: options }: PublicQuizQuestion, answers: Answers): Answer | undefined {
  const answer = answers[id];
  if (!answer) return undefined;
  if (type === QUIZ_QUESTION_TYPE.TEXT) return { answerId: null, text: answer.text };
  return options.some((option) => option.id === answer.answerId) ? { answerId: answer.answerId, text: null } : undefined;
}

/** Obavezan je samo izbor koji ima ponuđene odgovore. */
export function isUnanswered(question: PublicQuizQuestion, answers: Answers): boolean {
  return (
    question.type === QUIZ_QUESTION_TYPE.SINGLE && question.answers.length > 0 && !getAnswer(question, answers)?.answerId
  );
}

/** Prva sekcija kojoj nedostaje odgovor, a kad su svi tu, zadnja, iz koje se kviz šalje. */
export function getStepToReview(steps: Steps, answers: Answers): number {
  const filled = getFilledSteps(steps);
  const index = filled.findIndex(({ questions }) => questions.some((question) => isUnanswered(question, answers)));
  return index === -1 ? Math.max(filled.length - 1, 0) : index;
}

/** Svako pitanje ide u predaju, i ono bez odgovora. */
export function toSubmittedAnswers(steps: Steps, answers: Answers): SubmittedAnswer[] {
  return steps.flatMap(({ questions }) =>
    questions.map((question) => {
      const { answerId = null, text = null } = getAnswer(question, answers) ?? {};
      return { questionId: question.id, answerId, text };
    }),
  );
}

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** A, B, … Z, AA, AB, …; pitanje može imati i više odgovora nego što ima slova. */
export function answerLetter(index: number): string {
  const last = LETTERS.charAt(index % LETTERS.length);
  return index < LETTERS.length ? last : answerLetter(Math.floor(index / LETTERS.length) - 1) + last;
}
