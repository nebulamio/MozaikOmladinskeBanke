import type { CurrentUser } from "@shared/api/authContract";
import type { PublicQuiz, QuizEmailCheck, QuizOutcome } from "@shared/api/quizContract";
import { QUIZ_TYPE } from "@shared/constants/quiz.const";
import { RATE_LIMIT_RULE } from "@shared/constants/rateLimit.const";
import { findResult, getTotalScore } from "@shared/quiz/quizScore";
import type { QuizSubmissionInput } from "@shared/validation/quizSubmission.schema";
import { db, type DbExecutor, type Transaction } from "../../db/client";
import type { RequestContext } from "../../lib/requestContext";
import { ipSubject } from "../../rate-limit/clientSubject";
import { consumeOrThrow } from "../../rate-limit/rateLimit.service";
import { profileIncomplete } from "../auth/authErrors";
import { findAccountByEmail } from "../auth/user.repository";
import { matchAnswers, type MatchedAnswer } from "./matchAnswers";
import { findLastSubmission, insertSubmission, type Respondent } from "./publicQuiz.repository";
import { findQuizContent, type StoredQuestion } from "./quizContent.repository";
import {
  quizBankNotAvailable,
  quizEmailHasAccount,
  quizEmailRequired,
  quizNotFound,
  quizSignInRequired,
} from "./quizErrors";
import { findOfferedBanks, findPublishedQuiz, lockPublishedQuiz, type QuizRow } from "./quizzes.repository";

/** Javno ide samo tekst: bodovi, oznake pitanja i sakriveni odgovori bi otkrili kako se kviz boduje. */
function toPublicQuestion({ id, text, type, answers }: StoredQuestion) {
  return {
    id,
    text,
    type,
    answers: answers.filter(({ isVisible }) => isVisible).map((answer) => ({ id: answer.id, text: answer.text })),
  };
}

export async function getPublicQuiz(slug: string, user: CurrentUser | null): Promise<PublicQuiz> {
  const quiz = await findPublishedQuiz(db, slug);
  if (!quiz) throw quizNotFound();
  const [content, banks, last] = await Promise.all([
    findQuizContent(db, quiz.id),
    quiz.type === QUIZ_TYPE.RECRUITMENT ? findOfferedBanks(db, quiz.id) : null,
    user && findLastSubmission(db, quiz.id, { userId: user.id, email: null }),
  ]);
  return {
    title: quiz.title,
    isSignInRequired: !quiz.isAnonymousAllowed,
    banks,
    steps: content.steps.map(({ id, title, questions }) => ({ id, title, questions: questions.map(toPublicQuestion) })),
    lastSubmission: last
      ? {
          createdAt: last.createdAt.toISOString(),
          resultName: last.resultName,
          resultDescription: last.resultDescription,
        }
      : null,
  };
}

export async function consumeEmailCheckLimit({ ip }: RequestContext): Promise<void> {
  await consumeOrThrow([{ rule: RATE_LIMIT_RULE.QUIZ_EMAIL_CHECK_PER_IP, subject: ipSubject(ip) }]);
}

/** Svaka predaja se broji, i ona koja ne prođe provjeru: prijavljenoj osobi po računu, posjetiocu po IP adresi. */
export async function consumeSubmissionLimit(user: CurrentUser | null, { ip }: RequestContext): Promise<void> {
  await consumeOrThrow([
    user
      ? { rule: RATE_LIMIT_RULE.QUIZ_SUBMIT_PER_USER, subject: String(user.id) }
      : { rule: RATE_LIMIT_RULE.QUIZ_SUBMIT_PER_IP, subject: ipSubject(ip) },
  ]);
}

/** Email je mogao upisati bilo ko, pa odgovor ne govori kada je kviz popunjen ni s kojim rezultatom. */
export async function checkVisitorEmail(slug: string, email: string): Promise<QuizEmailCheck> {
  const quiz = await findPublishedQuiz(db, slug);
  if (!quiz) throw quizNotFound();
  if (!quiz.isAnonymousAllowed) throw quizSignInRequired();
  const [account, last] = await Promise.all([
    findAccountByEmail(db, email),
    findLastSubmission(db, quiz.id, { userId: null, email }),
  ]);
  return { hasAccount: account !== undefined, hasSubmission: last !== undefined };
}

async function requireRespondent(
  executor: DbExecutor,
  { isAnonymousAllowed }: QuizRow,
  email: string | null,
  user: CurrentUser | null,
): Promise<Respondent> {
  if (user) {
    if (user.mustCompleteProfile) throw profileIncomplete();
    return { userId: user.id, email: null };
  }
  if (!isAnonymousAllowed) throw quizSignInRequired();
  if (email === null) throw quizEmailRequired();
  if (await findAccountByEmail(executor, email)) throw quizEmailHasAccount();
  return { userId: null, email };
}

/** Samo kviz za izbor asistenata i asistentica ima banku, i to jednu od ponuđenih. */
async function requireBank(executor: DbExecutor, quiz: QuizRow, bankId: number | null): Promise<number | null> {
  if (quiz.type !== QUIZ_TYPE.RECRUITMENT) return null;
  const offered = await findOfferedBanks(executor, quiz.id);
  if (!offered.some(({ id }) => id === bankId)) throw quizBankNotAvailable();
  return bankId;
}

const toChosen = (matched: readonly MatchedAnswer[]) =>
  matched.flatMap(({ question: { isFirewall, isBigFive }, chosen }) =>
    chosen ? [{ isFirewall, isBigFive, position: chosen.position, score: chosen.score }] : [],
  );

/** Tekst i bodovi se prepisuju u predaju, da kasnija izmjena kviza ne promijeni ono što je osoba popunila. */
const toSubmissionAnswer = ({ question, chosen, freeText }: MatchedAnswer) => ({
  questionId: question.id,
  questionText: question.text,
  answerId: chosen?.id ?? null,
  answerText: chosen?.text ?? null,
  answerScore: chosen?.score ?? null,
  freeText,
});

async function saveSubmission(
  tx: Transaction,
  slug: string,
  input: QuizSubmissionInput,
  user: CurrentUser | null,
): Promise<QuizOutcome> {
  // Red kviza ostaje zaključan do kraja: izmjena, brisanje i druga predaja čekaju, pa je i broj pokušaja jedinstven.
  const quiz = await lockPublishedQuiz(tx, slug);
  if (!quiz) throw quizNotFound();
  const respondent = await requireRespondent(tx, quiz, input.email, user);
  const bankId = await requireBank(tx, quiz, input.bankId);
  const { steps, results } = await findQuizContent(tx, quiz.id);
  const matched = matchAnswers(
    steps.flatMap(({ questions }) => questions),
    input.answers,
  );
  const totalScore = getTotalScore(toChosen(matched));
  const result = findResult(results, totalScore);
  const last = await findLastSubmission(tx, quiz.id, respondent);
  await insertSubmission(
    tx,
    {
      ...respondent,
      quizId: quiz.id,
      attemptNumber: (last?.attemptNumber ?? 0) + 1,
      bankId,
      totalScore,
      resultId: result?.id ?? null,
    },
    matched.map(toSubmissionAnswer),
  );
  return { resultName: result?.name ?? null, resultDescription: result?.description ?? null };
}

export function submitQuiz(slug: string, input: QuizSubmissionInput, user: CurrentUser | null): Promise<QuizOutcome> {
  return db.transaction((tx) => saveSubmission(tx, slug, input, user));
}
