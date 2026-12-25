import { QUIZ_QUESTION_TYPE, type QuizQuestionType } from "@shared/constants/quiz.const";
import type { SubmittedAnswer } from "@shared/validation/quizSubmission.schema";
import type { StoredAnswer, StoredQuestion } from "./quizContent.repository";
import { quizAnswersInvalid } from "./quizErrors";

export interface MatchedAnswer {
  question: StoredQuestion;
  /** `null` uz slobodan tekst i uz pitanje bez ponuđenih odgovora. */
  chosen: StoredAnswer | null;
  freeText: string | null;
}

/** Pitanje bez vidljivih odgovora osoba ne može odgovoriti, pa jedino ono smije ostati bez izbora. */
function matchChoice(question: StoredQuestion, submitted: SubmittedAnswer | undefined): MatchedAnswer {
  const offered = question.answers.filter(({ isVisible }) => isVisible);
  const chosen = offered.find(({ id }) => id === submitted?.answerId) ?? null;
  const isMissing = chosen === null && (offered.length > 0 || (submitted?.answerId ?? null) !== null);
  if (isMissing || (submitted?.text ?? null) !== null) throw quizAnswersInvalid();
  return { question, chosen, freeText: null };
}

function matchText(question: StoredQuestion, submitted: SubmittedAnswer | undefined): MatchedAnswer {
  if ((submitted?.answerId ?? null) !== null) throw quizAnswersInvalid();
  return { question, chosen: null, freeText: submitted?.text ?? null };
}

/** Nova vrsta pitanja mora ovdje dobiti svoje pravilo. */
const MATCH_BY_TYPE: Record<
  QuizQuestionType,
  (question: StoredQuestion, submitted: SubmittedAnswer | undefined) => MatchedAnswer
> = {
  [QUIZ_QUESTION_TYPE.SINGLE]: matchChoice,
  [QUIZ_QUESTION_TYPE.TEXT]: matchText,
};

/** Poslani odgovori vezani za pitanja kviza; odbija tuđe, sakrivene, dvostruke i izostavljene odgovore. */
export function matchAnswers(
  questions: readonly StoredQuestion[],
  submitted: readonly SubmittedAnswer[],
): MatchedAnswer[] {
  const byQuestion = new Map(submitted.map((answer) => [answer.questionId, answer]));
  const knownIds = new Set(questions.map(({ id }) => id));
  const isUnexpected = byQuestion.size !== submitted.length || submitted.some(({ questionId }) => !knownIds.has(questionId));
  if (isUnexpected) throw quizAnswersInvalid();
  return questions.map((question) => MATCH_BY_TYPE[question.type](question, byQuestion.get(question.id)));
}
