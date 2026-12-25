import type { ListResponse } from "@shared/api/listContract";
import type {
  QuizQuestionStats,
  QuizStats,
  QuizSubmissionAnswer,
  QuizSubmissionDetails,
  QuizSubmissionListItem,
  QuizSubmissionQuiz,
} from "@shared/api/quizContract";
import { QUIZ_QUESTION_TYPE } from "@shared/constants/quiz.const";
import type { QuizSubmissionFilter, QuizSubmissionListQuery } from "@shared/validation/quizQuery.schema";
import { db } from "../../db/client";
import { findQuizContent } from "./quizContent.repository";
import { quizNotFound, quizSubmissionNotFound } from "./quizErrors";
import {
  countSubmissions,
  findAnswerCounts,
  findChosenBanks,
  findSubmission,
  findSubmissionAnswers,
  findSubmissionQuizzes,
  findSubmissionsPage,
  type SubmissionRow,
} from "./quizSubmissions.repository";
import { findQuiz, type QuizRow } from "./quizzes.repository";

const toListItem = ({ createdAt, ...row }: SubmissionRow): QuizSubmissionListItem => ({
  ...row,
  createdAt: createdAt.toISOString(),
});

export async function requireQuiz(quizId: number): Promise<QuizRow> {
  const quiz = await findQuiz(db, quizId);
  if (!quiz) throw quizNotFound();
  return quiz;
}

export async function listSubmissions(query: QuizSubmissionListQuery): Promise<ListResponse<QuizSubmissionListItem>> {
  await requireQuiz(query.quizId);
  const { rows, total } = await findSubmissionsPage(db, query);
  return { items: rows.map(toListItem), total, page: query.page, pageSize: query.pageSize };
}

export async function listSubmissionQuizzes(): Promise<QuizSubmissionQuiz[]> {
  const [quizzes, banks] = await Promise.all([findSubmissionQuizzes(db), findChosenBanks(db)]);
  return quizzes.map((quiz) => ({ ...quiz, banks: banks.get(quiz.id) ?? [] }));
}

type AnswerRow = Awaited<ReturnType<typeof findSubmissionAnswers>>[number];

/** Bodovi se prikazuju samo uz pitanje s oznakom „Bodovanje“. */
export const toSubmissionAnswer = (row: AnswerRow): QuizSubmissionAnswer => ({
  questionId: row.questionId,
  questionText: row.questionText,
  answerText: row.answerText,
  score: row.isScoring ? row.score : null,
  isFirewall: row.isFirewall,
});

export async function getSubmission(submissionId: number): Promise<QuizSubmissionDetails> {
  const [submission, answers] = await Promise.all([
    findSubmission(db, submissionId),
    findSubmissionAnswers(db, [submissionId]),
  ]);
  if (!submission) throw quizSubmissionNotFound();
  const { quizTitle, ...row } = submission;
  return { ...toListItem(row), quizTitle, answers: answers.map(toSubmissionAnswer) };
}

export async function getSubmissionStats(filter: QuizSubmissionFilter): Promise<QuizStats> {
  await requireQuiz(filter.quizId);
  const [{ steps }, submissionCount, counts] = await Promise.all([
    findQuizContent(db, filter.quizId),
    countSubmissions(db, filter),
    findAnswerCounts(db, filter),
  ]);
  const chosenByAnswer = new Map(counts.flatMap(({ answerId, chosenCount }) => (answerId === null ? [] : [[answerId, chosenCount]])));
  const answeredByQuestion = new Map<number, number>();
  for (const { questionId, chosenCount, textCount } of counts) {
    answeredByQuestion.set(questionId, (answeredByQuestion.get(questionId) ?? 0) + chosenCount + textCount);
  }
  const questions = steps.flatMap(({ title, questions: stepQuestions }) =>
    stepQuestions.map(
      ({ id, text, type, answers }): QuizQuestionStats => ({
        id,
        stepTitle: title,
        text,
        type,
        answeredCount: answeredByQuestion.get(id) ?? 0,
        answers:
          type === QUIZ_QUESTION_TYPE.TEXT
            ? []
            : answers.map((answer) => ({ id: answer.id, text: answer.text, count: chosenByAnswer.get(answer.id) ?? 0 })),
      }),
    ),
  );
  return { submissionCount, questions };
}
