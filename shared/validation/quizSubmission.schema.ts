import { z } from "zod";
import { QUIZ_FREE_TEXT_MAX_LENGTH } from "../constants/quiz.const";
import { emailField } from "./auth.schema";
import { bodyIdSchema, versionSchema } from "./list.schema";
import { cleanMultilineText, optionalText } from "./text";

/** Email posjetioca prije početka kviza. */
export const quizEmailSchema = z.object({ email: emailField });
export type QuizEmailInput = z.infer<typeof quizEmailSchema>;

const submittedAnswerSchema = z.object({
  questionId: bodyIdSchema,
  /** Izabran odgovor; `null` uz slobodan tekst i uz pitanje bez izbora. */
  answerId: bodyIdSchema.nullable(),
  text: optionalText(QUIZ_FREE_TEXT_MAX_LENGTH, cleanMultilineText),
});
export type SubmittedAnswer = z.infer<typeof submittedAnswerSchema>;

/**
 * Popunjen kviz. Da li su banka i email potrebni i da li odgovori pripadaju kvizu, zna tek server,
 * jer to zavisi od samog kviza.
 */
export const quizSubmissionSchema = z.object({
  /** Verzija kviza koju je osoba vidjela; izmijenjen kviz mora prvo ponovo pregledati. */
  version: versionSchema,
  bankId: bodyIdSchema.nullable(),
  /** Samo posjetilac; prijavljenoj osobi se upisuje račun. */
  email: emailField.nullable(),
  answers: z.array(submittedAnswerSchema),
});
export type QuizSubmissionInput = z.infer<typeof quizSubmissionSchema>;
