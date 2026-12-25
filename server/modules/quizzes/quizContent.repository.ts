import { asc, eq, inArray, isNotNull, sql, and } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import {
  quizAnswers,
  quizQuestions,
  quizResults,
  quizSteps,
  quizSubmissionAnswers,
  quizSubmissions,
} from "@shared/schema/index";
import { inChunks } from "../../db/chunks";
import type { DbExecutor, Transaction } from "../../db/client";

type StepRow = typeof quizSteps.$inferSelect;
type QuestionRow = typeof quizQuestions.$inferSelect;
type AnswerRow = typeof quizAnswers.$inferSelect;
type ResultRow = typeof quizResults.$inferSelect;
/** Red za upis; `id: null` je nova stavka. */
type Unsaved<TRow> = Omit<TRow, "id"> & { id: number | null };

export type StoredAnswer = AnswerRow;
export type StoredQuestion = QuestionRow & { answers: StoredAnswer[] };
type StoredStep = StepRow & { questions: StoredQuestion[] };
export interface StoredContent {
  steps: StoredStep[];
  results: ResultRow[];
}

function groupBy<TRow>(rows: readonly TRow[], keyOf: (row: TRow) => number): Map<number, TRow[]> {
  const groups = new Map<number, TRow[]>();
  for (const row of rows) {
    const group = groups.get(keyOf(row));
    if (group) group.push(row);
    else groups.set(keyOf(row), [row]);
  }
  return groups;
}

const questionsOf = (executor: DbExecutor, quizId: number) =>
  executor
    .select({ id: quizQuestions.id })
    .from(quizQuestions)
    .innerJoin(quizSteps, eq(quizSteps.id, quizQuestions.stepId))
    .where(eq(quizSteps.quizId, quizId));

/** Sekcije, pitanja, odgovori i rezultati kviza, svaki svojim redoslijedom. */
export async function findQuizContent(executor: DbExecutor, quizId: number): Promise<StoredContent> {
  // Jedan za drugim: poziva se i unutar transakcije, a ona ima samo jednu vezu.
  const steps = await executor.select().from(quizSteps).where(eq(quizSteps.quizId, quizId)).orderBy(asc(quizSteps.position));
  const questions = await executor
    .select()
    .from(quizQuestions)
    .where(inArray(quizQuestions.id, questionsOf(executor, quizId)))
    .orderBy(asc(quizQuestions.position));
  const answers = await executor
    .select()
    .from(quizAnswers)
    .where(inArray(quizAnswers.questionId, questionsOf(executor, quizId)))
    .orderBy(asc(quizAnswers.position));
  const results = await executor.select().from(quizResults).where(eq(quizResults.quizId, quizId)).orderBy(asc(quizResults.minScore));
  const answersByQuestion = groupBy(answers, ({ questionId }) => questionId);
  const questionsByStep = groupBy(
    questions.map((question) => ({ ...question, answers: answersByQuestion.get(question.id) ?? [] })),
    ({ stepId }) => stepId,
  );
  return { steps: steps.map((step) => ({ ...step, questions: questionsByStep.get(step.id) ?? [] })), results };
}

export interface UsedItems {
  questionIds: ReadonlySet<number>;
  answerIds: ReadonlySet<number>;
  resultIds: ReadonlySet<number>;
}

/** Stavke koje su u popunjenim kvizovima i zato se ne mogu obrisati. */
export async function findUsedItems(executor: DbExecutor, quizId: number): Promise<UsedItems> {
  const answers = await executor
    .selectDistinct({ questionId: quizSubmissionAnswers.questionId, answerId: quizSubmissionAnswers.answerId })
    .from(quizSubmissionAnswers)
    .where(inArray(quizSubmissionAnswers.questionId, questionsOf(executor, quizId)));
  const results = await executor
    .selectDistinct({ resultId: quizSubmissions.resultId })
    .from(quizSubmissions)
    .where(and(eq(quizSubmissions.quizId, quizId), isNotNull(quizSubmissions.resultId)));
  return {
    questionIds: new Set(answers.map(({ questionId }) => questionId)),
    answerIds: new Set(answers.flatMap(({ answerId }) => answerId ?? [])),
    resultIds: new Set(results.flatMap(({ resultId }) => resultId ?? [])),
  };
}

/** Vrijednost iz reda koji se upisuje, u `ON CONFLICT DO UPDATE`. */
const incoming = (column: PgColumn) => sql`excluded.${sql.identifier(column.name)}`;

/** Postojeće stavke imaju ID, pa se upisuju preko istog reda; cijeli kviz tako staje u nekoliko upita. */
function splitSaved<TRow extends { id: number | null }>(rows: readonly TRow[]) {
  const saved = rows.flatMap((row) => (row.id === null ? [] : [{ ...row, id: row.id }]));
  const created = rows.filter(({ id }) => id === null).map(({ id: _id, ...row }) => row);
  return { saved: inChunks(saved), created: inChunks(created) };
}

/** Vraća ID svake sekcije po njenom redoslijedu. */
export async function saveSteps(tx: Transaction, rows: readonly Unsaved<StepRow>[]): Promise<Map<number, number>> {
  const returned = { id: quizSteps.id, position: quizSteps.position };
  const { saved, created } = splitSaved(rows);
  const ids = new Map<number, number>();
  for (const chunk of saved) {
    const stored = await tx
      .insert(quizSteps)
      .overridingSystemValue()
      .values(chunk)
      .onConflictDoUpdate({
        target: quizSteps.id,
        set: { position: incoming(quizSteps.position), title: incoming(quizSteps.title) },
      })
      .returning(returned);
    for (const { id, position } of stored) ids.set(position, id);
  }
  for (const chunk of created) {
    for (const { id, position } of await tx.insert(quizSteps).values(chunk).returning(returned)) ids.set(position, id);
  }
  return ids;
}

/** Po ovome se poslije upisa nalazi ID pitanja. */
export const questionPlace = ({ stepId, position }: Pick<QuestionRow, "stepId" | "position">) => `${stepId}:${position}`;

/** Vraća ID svakog pitanja po njegovom mjestu u kvizu. */
export async function saveQuestions(tx: Transaction, rows: readonly Unsaved<QuestionRow>[]): Promise<Map<string, number>> {
  const returned = { id: quizQuestions.id, stepId: quizQuestions.stepId, position: quizQuestions.position };
  const { saved, created } = splitSaved(rows);
  const ids = new Map<string, number>();
  for (const chunk of saved) {
    const stored = await tx
      .insert(quizQuestions)
      .overridingSystemValue()
      .values(chunk)
      .onConflictDoUpdate({
        target: quizQuestions.id,
        set: {
          stepId: incoming(quizQuestions.stepId),
          position: incoming(quizQuestions.position),
          text: incoming(quizQuestions.text),
          type: incoming(quizQuestions.type),
          isScoring: incoming(quizQuestions.isScoring),
          isFirewall: incoming(quizQuestions.isFirewall),
          isBigFive: incoming(quizQuestions.isBigFive),
        },
      })
      .returning(returned);
    for (const row of stored) ids.set(questionPlace(row), row.id);
  }
  for (const chunk of created) {
    for (const row of await tx.insert(quizQuestions).values(chunk).returning(returned)) ids.set(questionPlace(row), row.id);
  }
  return ids;
}

export async function saveAnswers(tx: Transaction, rows: readonly Unsaved<AnswerRow>[]): Promise<void> {
  const { saved, created } = splitSaved(rows);
  for (const chunk of saved) {
    await tx
      .insert(quizAnswers)
      .overridingSystemValue()
      .values(chunk)
      .onConflictDoUpdate({
        target: quizAnswers.id,
        set: {
          position: incoming(quizAnswers.position),
          text: incoming(quizAnswers.text),
          score: incoming(quizAnswers.score),
          isVisible: incoming(quizAnswers.isVisible),
        },
      });
  }
  for (const chunk of created) await tx.insert(quizAnswers).values(chunk);
}

export async function saveResults(tx: Transaction, rows: readonly Unsaved<ResultRow>[]): Promise<void> {
  const { saved, created } = splitSaved(rows);
  for (const chunk of saved) {
    await tx
      .insert(quizResults)
      .overridingSystemValue()
      .values(chunk)
      .onConflictDoUpdate({
        target: quizResults.id,
        set: {
          name: incoming(quizResults.name),
          minScore: incoming(quizResults.minScore),
          maxScore: incoming(quizResults.maxScore),
          description: incoming(quizResults.description),
          type: incoming(quizResults.type),
        },
      });
  }
  for (const chunk of created) await tx.insert(quizResults).values(chunk);
}

export interface RemovedItems {
  stepIds: number[];
  questionIds: number[];
  answerIds: number[];
  resultIds: number[];
}

/** Odgovori prije pitanja, a pitanja prije sekcija. */
export async function deleteItems(tx: Transaction, removed: RemovedItems): Promise<void> {
  await tx.delete(quizAnswers).where(inArray(quizAnswers.id, removed.answerIds));
  await tx.delete(quizQuestions).where(inArray(quizQuestions.id, removed.questionIds));
  await tx.delete(quizSteps).where(inArray(quizSteps.id, removed.stepIds));
  await tx.delete(quizResults).where(inArray(quizResults.id, removed.resultIds));
}
