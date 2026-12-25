import { QUIZ_QUESTION_TYPE } from "@shared/constants/quiz.const";
import type { QuizInput } from "@shared/validation/quiz.schema";
import type { Transaction } from "../../db/client";
import { quizItemInSubmissions, quizItemUnknown } from "./quizErrors";
import {
  deleteItems,
  findQuizContent,
  findUsedItems,
  questionPlace,
  saveAnswers,
  saveQuestions,
  saveResults,
  saveSteps,
  type RemovedItems,
  type StoredContent,
} from "./quizContent.repository";

type Content = Pick<QuizInput, "steps" | "results">;

const savedIds = (items: readonly { id: number | null }[]) => items.flatMap(({ id }) => id ?? []);
const missingFrom = (kept: readonly number[], stored: readonly { id: number }[]) => {
  const keptIds = new Set(kept);
  return stored.flatMap(({ id }) => (keptIds.has(id) ? [] : [id]));
};

/** Svaki ID mora pripadati ovom kvizu (odgovor i svom pitanju) i pojaviti se samo jednom. */
function requireOwnItems(content: Content, stored: StoredContent): void {
  const storedQuestions = new Map(stored.steps.flatMap(({ questions }) => questions.map((question) => [question.id, question])));
  const questions = content.steps.flatMap((step) => step.questions);
  const isKnown = (ids: readonly number[], known: readonly { id: number }[]) =>
    new Set(ids).size === ids.length && missingFrom(ids, known).length === known.length - ids.length;

  const areOwn =
    isKnown(savedIds(content.steps), stored.steps) &&
    isKnown(savedIds(questions), [...storedQuestions.values()]) &&
    isKnown(savedIds(content.results), stored.results) &&
    questions.every(({ id, answers }) =>
      isKnown(savedIds(answers), (id === null ? undefined : storedQuestions.get(id))?.answers ?? []),
    );
  if (!areOwn) throw quizItemUnknown();
}

function findRemoved(content: Content, stored: StoredContent): RemovedItems {
  const questions = content.steps.flatMap((step) => step.questions);
  const storedQuestions = stored.steps.flatMap((step) => step.questions);
  const answerIds = questions.flatMap(({ id, type, answers }) =>
    // Pitanje pretvoreno u slobodan tekst čuva stare odgovore, da se vrate ako opet postane izbor.
    type === QUIZ_QUESTION_TYPE.TEXT
      ? []
      : missingFrom(savedIds(answers), storedQuestions.find((question) => question.id === id)?.answers ?? []),
  );
  return {
    stepIds: missingFrom(savedIds(content.steps), stored.steps),
    questionIds: missingFrom(savedIds(questions), storedQuestions),
    answerIds,
    resultIds: missingFrom(savedIds(content.results), stored.results),
  };
}

/** Predaja zaključava isti red kviza, pa stavka ne može ući u predaju između ove provjere i brisanja. */
async function requireUnused(tx: Transaction, quizId: number, removed: RemovedItems): Promise<void> {
  const used = await findUsedItems(tx, quizId);
  const isUsed =
    removed.questionIds.some((id) => used.questionIds.has(id)) ||
    removed.answerIds.some((id) => used.answerIds.has(id)) ||
    removed.resultIds.some((id) => used.resultIds.has(id));
  if (isUsed) throw quizItemInSubmissions();
}

const withPosition = <TItem>(items: readonly TItem[]) => items.map((item, index) => ({ item, position: index + 1 }));

/** Sadržaj kviza postaje tačno `content`; redoslijed je onaj u nizovima. Red kviza mora već biti zaključan. */
export async function saveQuizContent(tx: Transaction, quizId: number, content: Content): Promise<void> {
  const stored = await findQuizContent(tx, quizId);
  requireOwnItems(content, stored);
  const removed = findRemoved(content, stored);
  await requireUnused(tx, quizId, removed);

  const steps = withPosition(content.steps);
  const stepIds = await saveSteps(
    tx,
    steps.map(({ item: { id, title }, position }) => ({ id, quizId, position, title })),
  );
  const questions = steps.flatMap(({ item, position: stepPosition }) => {
    const stepId = requireSaved(stepIds.get(stepPosition));
    return withPosition(item.questions).map(({ item: { answers, ...question }, position }) => ({
      row: { ...question, stepId, position },
      answers,
    }));
  });
  const questionIds = await saveQuestions(
    tx,
    questions.map(({ row }) => row),
  );
  await saveAnswers(
    tx,
    questions.flatMap(({ row, answers }) => {
      const questionId = requireSaved(questionIds.get(questionPlace(row)));
      return withPosition(answers).map(({ item, position }) => ({ ...item, questionId, position }));
    }),
  );
  await saveResults(
    tx,
    content.results.map((result) => ({ ...result, quizId })),
  );
  // Tek poslije upisa: pitanje je moglo preći iz obrisane sekcije u drugu.
  await deleteItems(tx, removed);
}

function requireSaved(id: number | undefined): number {
  if (id === undefined) throw new Error("Saved quiz item returned no id");
  return id;
}
