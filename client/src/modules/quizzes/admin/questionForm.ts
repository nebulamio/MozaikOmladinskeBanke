import type { QuizQuestionFormValues, QuizQuestionInput } from "@shared/validation/quiz.schema";
import type { useApiForm } from "../../../components/form/useApiForm";

/** Forma jednog pitanja; dijele je prozor pitanja i polja njegovih odgovora. */
export type QuestionForm = ReturnType<typeof useApiForm<QuizQuestionFormValues, QuizQuestionInput>>;
