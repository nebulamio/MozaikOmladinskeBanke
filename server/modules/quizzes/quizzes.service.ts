import type {
  CreatedQuiz,
  QuizBank,
  QuizDetails,
  QuizListItem,
  QuizOption,
} from "@shared/api/quizContract";
import type { ListResponse } from "@shared/api/listContract";
import { QUIZ_NEXT_STATUSES, QUIZ_STATUS, QUIZ_TYPE, type QuizStatus } from "@shared/constants/quiz.const";
import { QUIZZES_SLUG_UNIQUE } from "@shared/schema/quizzes.table";
import type { QuizBanksInput, QuizDuplicateInput, QuizInput, QuizUpdate } from "@shared/validation/quiz.schema";
import type { QuizListQuery } from "@shared/validation/quizQuery.schema";
import { db, type Transaction } from "../../db/client";
import { transactUnique } from "../../db/transactUnique";
import { findQuizContent, findUsedItems, type StoredContent } from "./quizContent.repository";
import { saveQuizContent } from "./quizContent.service";
import {
  quizBankNotAvailable,
  quizBanksRequired,
  quizHasSubmissions,
  quizNotFound,
  quizSlugRequired,
  quizSlugTaken,
  quizStatusNotAllowed,
  quizVersionConflict,
} from "./quizErrors";
import {
  findPublishedQuizOptions,
  findQuiz,
  findQuizBankOptions,
  findOfferedBanks,
  findQuizBanks,
  findQuizzes,
  hasSubmissions,
  insertQuiz,
  lockQuiz,
  markQuizDeleted,
  replaceQuizBanks,
  updateQuizRow,
  updateQuizStatus,
  type QuizRow,
} from "./quizzes.repository";

const UNIQUE_ERRORS = { [QUIZZES_SLUG_UNIQUE]: quizSlugTaken };

export async function listQuizzes(query: QuizListQuery): Promise<ListResponse<QuizListItem>> {
  const { items, total } = await findQuizzes(db, query);
  return { items, total, page: query.page, pageSize: query.pageSize };
}

export async function getQuiz(quizId: number): Promise<QuizDetails> {
  const quiz = await findQuiz(db, quizId);
  if (!quiz) throw quizNotFound();
  const [banks, content, used] = await Promise.all([
    findQuizBanks(db, quizId),
    findQuizContent(db, quizId),
    findUsedItems(db, quizId),
  ]);
  return {
    id: quiz.id,
    version: quiz.version,
    title: quiz.title,
    type: quiz.type,
    slug: quiz.slug,
    isAnonymousAllowed: quiz.isAnonymousAllowed,
    status: quiz.status,
    banks,
    steps: content.steps.map(({ id, title, questions }) => ({
      id,
      title,
      questions: questions.map((question) => ({
        id: question.id,
        text: question.text,
        type: question.type,
        isScoring: question.isScoring,
        isFirewall: question.isFirewall,
        isBigFive: question.isBigFive,
        isInSubmissions: used.questionIds.has(question.id),
        answers: question.answers.map((answer) => ({
          id: answer.id,
          text: answer.text,
          score: answer.score,
          isVisible: answer.isVisible,
          isInSubmissions: used.answerIds.has(answer.id),
        })),
      })),
    })),
    results: content.results.map(({ id, name, minScore, maxScore, description, type }) => ({
      id,
      name,
      minScore,
      maxScore,
      description,
      type,
      isInSubmissions: used.resultIds.has(id),
    })),
  };
}

export const listQuizOptions = (): Promise<QuizOption[]> => findPublishedQuizOptions(db);
export const listQuizBankOptions = (quizId: number): Promise<QuizBank[]> => findQuizBankOptions(db, quizId);

export async function createQuiz(actorId: number, { steps, results, ...values }: QuizInput): Promise<CreatedQuiz> {
  return transactUnique(UNIQUE_ERRORS, async (tx) => {
    const id = await insertQuiz(tx, values, actorId);
    await saveQuizContent(tx, id, { steps, results });
    return { id };
  });
}

async function requireLockedQuiz(tx: Transaction, quizId: number): Promise<QuizRow> {
  const quiz = await lockQuiz(tx, quizId);
  if (!quiz) throw quizNotFound();
  return quiz;
}

/** Objavljen kviz mora imati adresu, a onaj za izbor asistenata i asistentica i aktivnu banku; inače ga niko ne bi mogao popuniti. */
async function requirePublishable(tx: Transaction, quizId: number, { type, slug }: Pick<QuizRow, "type" | "slug">): Promise<void> {
  if (slug === null) throw quizSlugRequired();
  if (type === QUIZ_TYPE.RECRUITMENT && (await findOfferedBanks(tx, quizId)).length === 0) throw quizBanksRequired();
}

export async function updateQuiz(
  actorId: number,
  quizId: number,
  { version, steps, results, ...values }: QuizUpdate,
): Promise<void> {
  await transactUnique(UNIQUE_ERRORS, async (tx) => {
    const quiz = await requireLockedQuiz(tx, quizId);
    if (quiz.version !== version) throw quizVersionConflict();
    if (quiz.status === QUIZ_STATUS.PUBLISHED) await requirePublishable(tx, quizId, values);
    await updateQuizRow(tx, quizId, values, actorId);
    await saveQuizContent(tx, quizId, { steps, results });
  });
}

export async function changeQuizStatus(actorId: number, quizId: number, status: QuizStatus): Promise<void> {
  await db.transaction(async (tx) => {
    const quiz = await requireLockedQuiz(tx, quizId);
    if (!QUIZ_NEXT_STATUSES[quiz.status].includes(status)) throw quizStatusNotAllowed();
    if (status === QUIZ_STATUS.PUBLISHED) await requirePublishable(tx, quizId, quiz);
    await updateQuizStatus(tx, quizId, status, actorId);
  });
}

export async function setQuizBanks(actorId: number, quizId: number, { bankIds, version }: QuizBanksInput): Promise<void> {
  await db.transaction(async (tx) => {
    const quiz = await requireLockedQuiz(tx, quizId);
    if (quiz.version !== version) throw quizVersionConflict();
    const offered = new Set((await findQuizBankOptions(tx, quizId)).map(({ id }) => id));
    if (!bankIds.every((id) => offered.has(id))) throw quizBankNotAvailable();
    await replaceQuizBanks(tx, quizId, bankIds, actorId);
    if (quiz.status === QUIZ_STATUS.PUBLISHED) await requirePublishable(tx, quizId, quiz);
    await updateQuizRow(tx, quizId, {}, actorId);
  });
}

export async function deleteQuiz(actorId: number, quizId: number): Promise<void> {
  await db.transaction(async (tx) => {
    await requireLockedQuiz(tx, quizId);
    if (await hasSubmissions(tx, quizId)) throw quizHasSubmissions();
    await markQuizDeleted(tx, quizId, actorId);
  });
}

/** Isti sadržaj bez ID-eva, pa se upisuje kao nov. */
function toNewContent({ steps, results }: StoredContent): Pick<QuizInput, "steps" | "results"> {
  return {
    steps: steps.map(({ title, questions }) => ({
      id: null,
      title,
      questions: questions.map(({ text, type, isScoring, isFirewall, isBigFive, answers }) => ({
        id: null,
        text,
        type,
        isScoring,
        isFirewall,
        isBigFive,
        answers: answers.map((answer) => ({ id: null, text: answer.text, score: answer.score, isVisible: answer.isVisible })),
      })),
    })),
    results: results.map(({ name, minScore, maxScore, description, type }) => ({
      id: null,
      name,
      minScore,
      maxScore,
      description,
      type,
    })),
  };
}

/** Kopija je nacrt bez adrese, sa sadržajem i bankama. */
export async function duplicateQuiz(actorId: number, quizId: number, { title }: QuizDuplicateInput): Promise<CreatedQuiz> {
  return db.transaction(async (tx) => {
    const { type, isAnonymousAllowed } = await requireLockedQuiz(tx, quizId);
    const content = await findQuizContent(tx, quizId);
    const banks = await findQuizBanks(tx, quizId);
    const id = await insertQuiz(tx, { title, type, slug: null, isAnonymousAllowed }, actorId);
    await saveQuizContent(tx, id, toNewContent(content));
    await replaceQuizBanks(tx, id, banks.map((bank) => bank.id), actorId);
    return { id };
  });
}
