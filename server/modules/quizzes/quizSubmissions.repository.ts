import { and, asc, count, desc, eq, inArray, isNotNull, isNull, sql, type SQL } from "drizzle-orm";
import type { QuizBank } from "@shared/api/quizContract";
import { QUIZ_RESPONDENT, QUIZ_TYPE } from "@shared/constants/quiz.const";
import { isNotDeleted } from "@shared/schema/audit";
import {
  banks,
  quizQuestions,
  quizResults,
  quizSteps,
  quizSubmissionAnswers,
  quizSubmissions,
  quizzes,
  users,
} from "@shared/schema/index";
import type { QuizSubmissionFilter, QuizSubmissionListQuery } from "@shared/validation/quizQuery.schema";
import type { DbExecutor } from "../../db/client";
import { countWhere } from "../../db/countWhere";
import { isWithinDays } from "../../db/dateRange";
import { containsFoldedText } from "../../db/search";

/** Tačno jedno od dva postoji: račun ili email posjetioca. */
const emailSql = sql<string>`coalesce(${users.email}, ${quizSubmissions.email})`;

const submissionColumns = {
  id: quizSubmissions.id,
  user: { id: users.id, firstName: users.firstName, lastName: users.lastName },
  email: emailSql,
  bankPlace: banks.place,
  attemptNumber: quizSubmissions.attemptNumber,
  totalScore: quizSubmissions.totalScore,
  result: { name: quizResults.name, type: quizResults.type },
  createdAt: quizSubmissions.createdAt,
};

const selectSubmissions = (executor: DbExecutor) =>
  executor
    .select(submissionColumns)
    .from(quizSubmissions)
    .leftJoin(users, eq(users.id, quizSubmissions.userId))
    .leftJoin(banks, eq(banks.id, quizSubmissions.bankId))
    .leftJoin(quizResults, eq(quizResults.id, quizSubmissions.resultId))
    .$dynamic();
export type SubmissionRow = Awaited<ReturnType<typeof selectSubmissions>>[number];

function matchesFilters(filter: QuizSubmissionFilter): SQL | undefined {
  const { quizId, respondent, resultType, bankId, q, submittedFrom, submittedTo } = filter;
  return and(
    eq(quizSubmissions.quizId, quizId),
    respondent && (respondent === QUIZ_RESPONDENT.USER ? isNotNull : isNull)(quizSubmissions.userId),
    resultType && eq(quizResults.type, resultType),
    bankId === undefined ? undefined : eq(quizSubmissions.bankId, bankId),
    q ? containsFoldedText(sql`coalesce(${users.firstName} || ' ' || ${users.lastName} || ' ', '') || ${emailSql}`, q) : undefined,
    isWithinDays(quizSubmissions.createdAt, submittedFrom, submittedTo),
  );
}

/** Osoba i rezultat su u upitu i kad se samo broji, jer ih gledaju pretraga i filter. */
const selectMatchingIds = (executor: DbExecutor, filter: QuizSubmissionFilter) =>
  executor
    .select({ id: quizSubmissions.id })
    .from(quizSubmissions)
    .leftJoin(users, eq(users.id, quizSubmissions.userId))
    .leftJoin(quizResults, eq(quizResults.id, quizSubmissions.resultId))
    .where(matchesFilters(filter));

const newestFirst = [desc(quizSubmissions.createdAt), desc(quizSubmissions.id)] as const;

export async function countSubmissions(executor: DbExecutor, filter: QuizSubmissionFilter): Promise<number> {
  return executor.$count(selectMatchingIds(executor, filter).as("matching"));
}

export async function findSubmissionsPage(executor: DbExecutor, query: QuizSubmissionListQuery) {
  const [rows, total] = await Promise.all([
    selectSubmissions(executor)
      .where(matchesFilters(query))
      .orderBy(...newestFirst)
      .limit(query.pageSize)
      .offset((query.page - 1) * query.pageSize),
    countSubmissions(executor, query),
  ]);
  return { rows, total };
}

/** Redoslijed izvoza; same predaje se poslije čitaju u dijelovima. */
export async function findSubmissionIds(executor: DbExecutor, filter: QuizSubmissionFilter, limit: number): Promise<number[]> {
  const rows = await selectMatchingIds(executor, filter)
    .orderBy(...newestFirst)
    .limit(limit);
  return rows.map(({ id }) => id);
}

export function findSubmissionsByIds(executor: DbExecutor, ids: readonly number[]): Promise<SubmissionRow[]> {
  return selectSubmissions(executor)
    .where(inArray(quizSubmissions.id, [...ids]))
    .orderBy(...newestFirst);
}

export async function findSubmission(executor: DbExecutor, submissionId: number) {
  const [[row], [quiz]] = await Promise.all([
    selectSubmissions(executor).where(eq(quizSubmissions.id, submissionId)),
    executor
      .select({ title: quizzes.title })
      .from(quizSubmissions)
      .innerJoin(quizzes, eq(quizzes.id, quizSubmissions.quizId))
      .where(eq(quizSubmissions.id, submissionId)),
  ]);
  return row && quiz ? { ...row, quizTitle: quiz.title } : undefined;
}

/** Odgovori predaja, redom kojim su pitanja u kvizu. */
export function findSubmissionAnswers(executor: DbExecutor, submissionIds: readonly number[]) {
  return executor
    .select({
      submissionId: quizSubmissionAnswers.submissionId,
      questionId: quizSubmissionAnswers.questionId,
      questionText: quizSubmissionAnswers.questionText,
      answerText: sql<string | null>`coalesce(${quizSubmissionAnswers.answerText}, ${quizSubmissionAnswers.freeText})`,
      score: quizSubmissionAnswers.answerScore,
      isScoring: quizQuestions.isScoring,
      isFirewall: quizQuestions.isFirewall,
    })
    .from(quizSubmissionAnswers)
    .innerJoin(quizQuestions, eq(quizQuestions.id, quizSubmissionAnswers.questionId))
    .innerJoin(quizSteps, eq(quizSteps.id, quizQuestions.stepId))
    .where(inArray(quizSubmissionAnswers.submissionId, [...submissionIds]))
    .orderBy(asc(quizSubmissionAnswers.submissionId), asc(quizSteps.position), asc(quizQuestions.position));
}

/** Koliko je puta izabran svaki odgovor, a za slobodan tekst koliko je osoba nešto upisalo. */
export function findAnswerCounts(executor: DbExecutor, filter: QuizSubmissionFilter) {
  return executor
    .select({
      questionId: quizSubmissionAnswers.questionId,
      answerId: quizSubmissionAnswers.answerId,
      chosenCount: count(quizSubmissionAnswers.answerId),
      textCount: countWhere(isNotNull(quizSubmissionAnswers.freeText)),
    })
    .from(quizSubmissionAnswers)
    .where(inArray(quizSubmissionAnswers.submissionId, selectMatchingIds(executor, filter)))
    .groupBy(quizSubmissionAnswers.questionId, quizSubmissionAnswers.answerId);
}

/** Kviz za izbor asistenata i asistentica je prvi, pa najnoviji. */
export function findSubmissionQuizzes(executor: DbExecutor) {
  return executor
    .select({ id: quizzes.id, title: quizzes.title })
    .from(quizzes)
    .where(isNotDeleted(quizzes.deletedAt))
    .orderBy(desc(sql`${quizzes.type} = ${QUIZ_TYPE.RECRUITMENT}`), desc(quizzes.createdAt), desc(quizzes.id));
}

/** Kviz je mogao promijeniti tip poslije predaja, pa o banci govore same predaje. */
export async function hasSubmissionBanks(executor: DbExecutor, quizId: number): Promise<boolean> {
  const [row] = await executor
    .select({ id: quizSubmissions.id })
    .from(quizSubmissions)
    .where(and(eq(quizSubmissions.quizId, quizId), isNotNull(quizSubmissions.bankId)))
    .limit(1);
  return row !== undefined;
}

/** Banke izabrane u predajama, po kvizu. */
export async function findChosenBanks(executor: DbExecutor): Promise<Map<number, QuizBank[]>> {
  const rows = await executor
    .selectDistinct({ quizId: quizSubmissions.quizId, id: banks.id, place: banks.place })
    .from(quizSubmissions)
    .innerJoin(banks, eq(banks.id, quizSubmissions.bankId))
    .orderBy(banks.place, banks.id);
  const byQuiz = new Map<number, QuizBank[]>();
  for (const { quizId, ...bank } of rows) byQuiz.set(quizId, [...(byQuiz.get(quizId) ?? []), bank]);
  return byQuiz;
}
