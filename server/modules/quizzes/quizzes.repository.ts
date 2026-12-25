import { and, desc, eq, exists, inArray, notInArray, or, sql } from "drizzle-orm";
import type { QuizBank, QuizListItem, QuizOption } from "@shared/api/quizContract";
import { BANK_STATUS } from "@shared/constants/bank.const";
import { QUIZ_STATUS, type QuizStatus } from "@shared/constants/quiz.const";
import { isNotDeleted } from "@shared/schema/audit";
import { banks, quizBanks, quizQuestions, quizSteps, quizSubmissions, quizzes } from "@shared/schema/index";
import type { QuizListQuery } from "@shared/validation/quizQuery.schema";
import type { DbExecutor, Transaction } from "../../db/client";
import { containsFoldedText } from "../../db/search";

export type QuizRow = typeof quizzes.$inferSelect;
/** Kolone koje upisuje forma kviza. */
type QuizValues = Pick<QuizRow, "title" | "type" | "slug" | "isAnonymousAllowed">;

const isActiveQuiz = isNotDeleted(quizzes.deletedAt);

export async function findQuizzes(
  executor: DbExecutor,
  { page, pageSize, q, type, status }: QuizListQuery,
): Promise<{ items: QuizListItem[]; total: number }> {
  const where = and(
    isActiveQuiz,
    q === undefined ? undefined : containsFoldedText(quizzes.title, q),
    type === undefined ? undefined : eq(quizzes.type, type),
    status === undefined ? undefined : eq(quizzes.status, status),
  );
  const [items, total] = await Promise.all([
    executor
      .select({
        id: quizzes.id,
        title: quizzes.title,
        type: quizzes.type,
        slug: quizzes.slug,
        isAnonymousAllowed: quizzes.isAnonymousAllowed,
        status: quizzes.status,
        stepCount: executor.$count(quizSteps, eq(quizSteps.quizId, quizzes.id)),
        questionCount: executor.$count(
          quizQuestions,
          inArray(
            quizQuestions.stepId,
            executor.select({ id: quizSteps.id }).from(quizSteps).where(eq(quizSteps.quizId, quizzes.id)),
          ),
        ),
      })
      .from(quizzes)
      .where(where)
      .orderBy(desc(quizzes.createdAt), desc(quizzes.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    executor.$count(quizzes, where),
  ]);
  return { items, total };
}

export async function findQuiz(executor: DbExecutor, quizId: number): Promise<QuizRow | undefined> {
  const [quiz] = await executor.select().from(quizzes).where(and(eq(quizzes.id, quizId), isActiveQuiz));
  return quiz;
}

/** Izmjena, status, brisanje i predaja istog kviza idu jedna po jedna. */
export async function lockQuiz(tx: Transaction, quizId: number): Promise<QuizRow | undefined> {
  const [quiz] = await tx
    .select()
    .from(quizzes)
    .where(and(eq(quizzes.id, quizId), isActiveQuiz))
    .for("no key update");
  return quiz;
}

const isPublishedAt = (slug: string) =>
  and(eq(quizzes.slug, slug), eq(quizzes.status, QUIZ_STATUS.PUBLISHED), isActiveQuiz);

export async function findPublishedQuiz(executor: DbExecutor, slug: string): Promise<QuizRow | undefined> {
  const [quiz] = await executor.select().from(quizzes).where(isPublishedAt(slug));
  return quiz;
}

/** Kviz ostaje objavljen i neizmijenjen dok se predaja ne upiše. */
export async function lockPublishedQuiz(tx: Transaction, slug: string): Promise<QuizRow | undefined> {
  const [quiz] = await tx.select().from(quizzes).where(isPublishedAt(slug)).for("no key update");
  return quiz;
}

export function findPublishedQuizOptions(executor: DbExecutor): Promise<QuizOption[]> {
  return executor
    .select({ slug: sql<string>`${quizzes.slug}`, title: quizzes.title })
    .from(quizzes)
    .where(and(eq(quizzes.status, QUIZ_STATUS.PUBLISHED), isActiveQuiz))
    .orderBy(quizzes.title, quizzes.id);
}

export async function insertQuiz(tx: Transaction, values: QuizValues, actorId: number): Promise<number> {
  const [created] = await tx
    .insert(quizzes)
    .values({ ...values, createdBy: actorId, updatedBy: actorId })
    .returning({ id: quizzes.id });
  if (!created) throw new Error("Quiz insert returned no row");
  return created.id;
}

/** Sadržaj kviza ili njegove banke su izmijenjeni, pa raste i verzija. Red je već zaključan. */
export async function updateQuizRow(
  tx: Transaction,
  quizId: number,
  values: Partial<QuizValues>,
  actorId: number,
): Promise<void> {
  await tx
    .update(quizzes)
    .set({ ...values, version: sql`${quizzes.version} + 1`, updatedBy: actorId })
    .where(eq(quizzes.id, quizId));
}

/** Verzija ostaje ista: status nije u formi, pa otvorena forma ne smije zastarjeti zbog objave. */
export async function updateQuizStatus(tx: Transaction, quizId: number, status: QuizStatus, actorId: number): Promise<void> {
  await tx.update(quizzes).set({ status, updatedBy: actorId }).where(eq(quizzes.id, quizId));
}

/** Red ostaje, a adresa je opet slobodna. */
export async function markQuizDeleted(tx: Transaction, quizId: number, actorId: number): Promise<void> {
  await tx
    .update(quizzes)
    .set({ deletedAt: sql`now()`, deletedBy: actorId })
    .where(eq(quizzes.id, quizId));
}

export async function hasSubmissions(executor: DbExecutor, quizId: number): Promise<boolean> {
  const [row] = await executor
    .select({ id: quizSubmissions.id })
    .from(quizSubmissions)
    .where(eq(quizSubmissions.quizId, quizId))
    .limit(1);
  return row !== undefined;
}

const bankColumns = { id: banks.id, place: banks.place };

export function findQuizBanks(executor: DbExecutor, quizId: number): Promise<QuizBank[]> {
  return executor
    .select(bankColumns)
    .from(quizBanks)
    .innerJoin(banks, eq(banks.id, quizBanks.bankId))
    .where(eq(quizBanks.quizId, quizId))
    .orderBy(banks.place, banks.id);
}

/** Banke koje osoba smije izabrati: ponuđene u kvizu i aktivne. */
export function findOfferedBanks(executor: DbExecutor, quizId: number): Promise<QuizBank[]> {
  return executor
    .select(bankColumns)
    .from(quizBanks)
    .innerJoin(banks, eq(banks.id, quizBanks.bankId))
    .where(and(eq(quizBanks.quizId, quizId), eq(banks.status, BANK_STATUS.ACTIVE)))
    .orderBy(banks.place, banks.id);
}

/** Aktivne banke, a uz `quizId` i one koje kviz već ima, da neaktivna banka ne spriječi izmjenu izbora. */
export function findQuizBankOptions(executor: DbExecutor, quizId: number | undefined): Promise<QuizBank[]> {
  const isInQuiz =
    quizId === undefined
      ? undefined
      : exists(
          executor
            .select({ found: sql`1` })
            .from(quizBanks)
            .where(and(eq(quizBanks.quizId, quizId), eq(quizBanks.bankId, banks.id))),
        );
  return executor
    .select(bankColumns)
    .from(banks)
    .where(or(eq(banks.status, BANK_STATUS.ACTIVE), isInQuiz))
    .orderBy(banks.place, banks.id);
}

/** Banke kviza postaju tačno `bankIds`: skinute se brišu, a nove dodaju. */
export async function replaceQuizBanks(
  tx: Transaction,
  quizId: number,
  bankIds: readonly number[],
  actorId: number,
): Promise<void> {
  await tx.delete(quizBanks).where(and(eq(quizBanks.quizId, quizId), notInArray(quizBanks.bankId, [...bankIds])));
  if (bankIds.length === 0) return;
  await tx
    .insert(quizBanks)
    .values(bankIds.map((bankId) => ({ quizId, bankId, createdBy: actorId })))
    .onConflictDoNothing();
}
