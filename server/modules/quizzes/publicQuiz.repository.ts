import { and, desc, eq, sql } from "drizzle-orm";
import { quizResults, quizSubmissionAnswers, quizSubmissions } from "@shared/schema/index";
import { inChunks } from "../../db/chunks";
import type { DbExecutor, Transaction } from "../../db/client";

/** Osoba s računom ili posjetilac s emailom. */
export type Respondent = { userId: number; email: null } | { userId: null; email: string };

const isBy = ({ userId, email }: Respondent) =>
  userId === null ? eq(quizSubmissions.email, email) : eq(quizSubmissions.userId, userId);

export async function findLastSubmission(executor: DbExecutor, quizId: number, respondent: Respondent) {
  const [submission] = await executor
    .select({
      attemptNumber: quizSubmissions.attemptNumber,
      createdAt: quizSubmissions.createdAt,
      resultName: quizResults.name,
      resultDescription: quizResults.description,
    })
    .from(quizSubmissions)
    .leftJoin(quizResults, eq(quizResults.id, quizSubmissions.resultId))
    .where(and(eq(quizSubmissions.quizId, quizId), isBy(respondent)))
    .orderBy(desc(quizSubmissions.attemptNumber))
    .limit(1);
  return submission;
}

/** Predaje iste osobe na istom kvizu idu jedna po jedna, zbog broja pokušaja; ostale osobe ne čekaju. */
export async function lockRespondent(tx: Transaction, quizId: number, { userId, email }: Respondent): Promise<void> {
  const key = `quiz_submission:${quizId}:${userId ?? email}`;
  await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${key}, 0))`);
}

type NewSubmission = Omit<typeof quizSubmissions.$inferInsert, "id" | "createdAt">;
type NewSubmissionAnswer = Omit<typeof quizSubmissionAnswers.$inferInsert, "submissionId">;

export async function insertSubmission(
  tx: Transaction,
  submission: NewSubmission,
  answers: readonly NewSubmissionAnswer[],
): Promise<void> {
  const [created] = await tx.insert(quizSubmissions).values(submission).returning({ id: quizSubmissions.id });
  if (!created) throw new Error("Quiz submission insert returned no row");
  for (const chunk of inChunks(answers)) {
    await tx.insert(quizSubmissionAnswers).values(chunk.map((answer) => ({ ...answer, submissionId: created.id })));
  }
}
