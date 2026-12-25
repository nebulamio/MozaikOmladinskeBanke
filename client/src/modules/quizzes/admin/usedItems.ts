import type { QuizDetails } from "@shared/api/quizContract";

/** Stavke iz popunjenih kvizova; ne mogu se obrisati. Nova stavka nema ID. */
export interface UsedItems {
  hasAny: boolean;
  hasQuestion: (id: number | null) => boolean;
  hasAnswer: (id: number | null) => boolean;
  hasResult: (id: number | null) => boolean;
}

export function getUsedItems(quiz: QuizDetails | undefined): UsedItems {
  const usedIds = (items: readonly { id: number; isInSubmissions: boolean }[]) =>
    new Set(items.filter(({ isInSubmissions }) => isInSubmissions).map(({ id }) => id));
  const questions = quiz?.steps.flatMap((step) => step.questions) ?? [];
  const questionIds = usedIds(questions);
  const answerIds = usedIds(questions.flatMap(({ answers }) => answers));
  const resultIds = usedIds(quiz?.results ?? []);
  return {
    hasAny: questionIds.size + resultIds.size > 0,
    hasQuestion: (id) => id !== null && questionIds.has(id),
    hasAnswer: (id) => id !== null && answerIds.has(id),
    hasResult: (id) => id !== null && resultIds.has(id),
  };
}
