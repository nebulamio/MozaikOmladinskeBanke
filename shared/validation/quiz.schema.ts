import { z } from "zod";
import { ErrorKey, type ErrorKeyValue } from "../constants/errorKeys.const";
import {
  QUIZ_ANSWER_SCORE_MAX,
  QUIZ_ANSWER_SCORE_MIN,
  QUIZ_ANSWER_TEXT_MAX_LENGTH,
  QUIZ_BIG_FIVE_ELIMINATING_POSITION,
  QUIZ_QUESTION_TEXT_MAX_LENGTH,
  QUIZ_QUESTION_TYPE,
  QUIZ_RESULT_DESCRIPTION_MAX_LENGTH,
  QUIZ_RESULT_NAME_MAX_LENGTH,
  QUIZ_RESULT_TYPE,
  QUIZ_STATUS,
  QUIZ_STEP_TITLE_MAX_LENGTH,
  QUIZ_TITLE_MAX_LENGTH,
  QUIZ_TYPE,
  type QuizResultType,
} from "../constants/quiz.const";
import { bodyIdSchema, versionSchema } from "./list.schema";
import { COUNT_PATTERN, parseNumber } from "./number";
import { slugSchema } from "./slug.schema";
import { cleanMultilineText, optionalText, requiredText } from "./text";

const KEY = ErrorKey.VALIDATION;
/** Najveći `integer` u Postgresu. */
const TOTAL_SCORE_MAX = 2_147_483_647;

/** Obavezan cijeli broj: forma daje tekst, a API broj. */
function wholeNumber(min: number, max: number, error: ErrorKeyValue) {
  return z.preprocess(
    (value: string | number) => parseNumber(value, COUNT_PATTERN),
    z.int32({ error }).min(min, { error }).max(max, { error }),
  );
}

/** Prazan izbor u formi je `null`. */
const emptyAsNull = <TValue>(value: TValue | "") => (value === "" ? null : value);

/** `null` je stavka koja još nije sačuvana. */
const itemId = bodyIdSchema.nullable();
const title = requiredText(KEY.QUIZ_TITLE_REQUIRED, KEY.TEXT_TOO_LONG, QUIZ_TITLE_MAX_LENGTH);

const answerSchema = z.object({
  id: itemId,
  text: requiredText(KEY.TEXT_REQUIRED, KEY.TEXT_TOO_LONG, QUIZ_ANSWER_TEXT_MAX_LENGTH),
  score: wholeNumber(QUIZ_ANSWER_SCORE_MIN, QUIZ_ANSWER_SCORE_MAX, KEY.QUIZ_SCORE_INVALID),
  isVisible: z.boolean(),
});
export type QuizAnswerFormValues = z.input<typeof answerSchema>;

const questionFields = {
  id: itemId,
  text: requiredText(KEY.TEXT_REQUIRED, KEY.TEXT_TOO_LONG, QUIZ_QUESTION_TEXT_MAX_LENGTH, cleanMultilineText),
  isScoring: z.boolean(),
};

const singleQuestion = z
  .object({
    ...questionFields,
    type: z.literal(QUIZ_QUESTION_TYPE.SINGLE),
    isFirewall: z.boolean(),
    isBigFive: z.boolean(),
    answers: z.array(answerSchema).min(1, { error: KEY.QUIZ_ANSWERS_REQUIRED }),
  })
  .refine(({ isBigFive, answers }) => !isBigFive || answers.length >= QUIZ_BIG_FIVE_ELIMINATING_POSITION, {
    path: ["answers"],
    error: KEY.QUIZ_BIG_FIVE_ANSWERS_REQUIRED,
  });

const alwaysFalse = z.boolean().transform(() => false);
/** Slobodan tekst nema eliminaciju, a odgovori koje je pitanje ranije imalo se ne provjeravaju i ne šalju. */
const textQuestion = z.object({
  ...questionFields,
  type: z.literal(QUIZ_QUESTION_TYPE.TEXT),
  isFirewall: alwaysFalse,
  isBigFive: alwaysFalse,
  answers: z.custom<QuizAnswerFormValues[]>().transform((): z.output<typeof answerSchema>[] => []),
});

export const quizQuestionSchema = z
  .discriminatedUnion("type", [singleQuestion, textQuestion])
  // Big Five je uvijek eliminacijsko pitanje i nikad se ne boduje.
  .transform((question) => (question.isBigFive ? { ...question, isFirewall: true, isScoring: false } : question));
export type QuizQuestionFormValues = z.input<typeof quizQuestionSchema>;
export type QuizQuestionInput = z.output<typeof quizQuestionSchema>;

const stepSchema = z.object({
  id: itemId,
  title: requiredText(KEY.TEXT_REQUIRED, KEY.TEXT_TOO_LONG, QUIZ_STEP_TITLE_MAX_LENGTH),
  questions: z.array(quizQuestionSchema),
});

const totalScore = wholeNumber(0, TOTAL_SCORE_MAX, KEY.QUIZ_RESULT_SCORE_INVALID);
const resultSchema = z
  .object({
    id: itemId,
    name: requiredText(KEY.TEXT_REQUIRED, KEY.TEXT_TOO_LONG, QUIZ_RESULT_NAME_MAX_LENGTH),
    minScore: totalScore,
    maxScore: totalScore,
    description: optionalText(QUIZ_RESULT_DESCRIPTION_MAX_LENGTH, cleanMultilineText),
    type: z.preprocess(emptyAsNull<QuizResultType | null>, z.enum(QUIZ_RESULT_TYPE).nullable()),
  })
  .refine(({ minScore, maxScore }) => minScore <= maxScore, {
    path: ["maxScore"],
    error: KEY.QUIZ_RESULT_RANGE_INVALID,
  });

const quizFields = z.object({
  title,
  type: z.enum(QUIZ_TYPE, { error: KEY.QUIZ_TYPE_REQUIRED }),
  /** Nacrt može biti bez adrese. */
  slug: z.preprocess(
    (value: string | null) => (typeof value === "string" && value.trim() === "" ? null : value),
    slugSchema.nullable(),
  ),
  isAnonymousAllowed: z.boolean(),
  steps: z
    .array(stepSchema)
    .refine((steps) => steps.some(({ questions }) => questions.length > 0), { error: KEY.QUIZ_QUESTION_REQUIRED }),
  results: z.array(resultSchema),
});
type QuizFields = z.output<typeof quizFields>;

/** Svaki zbir pripada najviše jednom rezultatu. Greška stoji na rasponu koji počinje kasnije. */
function checkRanges({ results }: QuizFields, context: z.RefinementCtx): void {
  const ranges = results
    .map(({ minScore, maxScore }, index) => ({ minScore, maxScore, index }))
    .sort((first, second) => first.minScore - second.minScore);
  ranges.reduce((takenUpTo, { minScore, maxScore, index }) => {
    if (minScore <= takenUpTo) {
      context.addIssue({ code: "custom", path: ["results", index, "minScore"], message: KEY.QUIZ_RESULT_RANGES_OVERLAP });
    }
    return Math.max(takenUpTo, maxScore);
  }, -1);
}

/** Prijava za asistenta ili asistenticu se veže za račun, pa posjetilac takav kviz ne može popuniti. */
const withVisitorRule = <TQuiz extends QuizFields>(quiz: TQuiz): TQuiz => ({
  ...quiz,
  isAnonymousAllowed: quiz.isAnonymousAllowed && quiz.type !== QUIZ_TYPE.RECRUITMENT,
});

/** Cijeli kviz: sekcije, pitanja, odgovori i rezultati se čuvaju zajedno, a redoslijed je onaj u nizu. */
export const quizSchema = quizFields.superRefine(checkRanges).transform(withVisitorRule);
export type QuizInput = z.output<typeof quizSchema>;
export type QuizFormValues = z.input<typeof quizSchema>;

/** Uz izmjenu ide verzija od koje je osoba krenula. */
export const quizUpdateSchema = quizFields
  .extend({ version: versionSchema })
  .superRefine(checkRanges)
  .transform(withVisitorRule);
export type QuizUpdate = z.output<typeof quizUpdateSchema>;

/** Naziv kopije pravi klijent, na jeziku osobe. */
export const quizDuplicateSchema = z.object({ title });
export type QuizDuplicateInput = z.output<typeof quizDuplicateSchema>;

export const quizStatusSchema = z.object({ status: z.enum(QUIZ_STATUS) });

export const quizBanksSchema = z.object({
  bankIds: z.array(bodyIdSchema).transform((ids) => [...new Set(ids)]),
  version: versionSchema,
});
export type QuizBanksInput = z.output<typeof quizBanksSchema>;
