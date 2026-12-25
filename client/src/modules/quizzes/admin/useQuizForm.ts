import { useMutation } from "@tanstack/react-query";
import type { QuizDetails } from "@shared/api/quizContract";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { quizSchema, type QuizFormValues, type QuizInput } from "@shared/validation/quiz.schema";
import { useApiForm } from "../../../components/form/useApiForm";

interface QuizFormOptions {
  /** Izostavljeno za novi kviz. */
  quiz?: QuizDetails;
  save: (input: QuizInput) => Promise<unknown>;
  onSaved: (title: string) => Promise<void>;
}

export function useQuizForm({ quiz, save, onSaved }: QuizFormOptions) {
  // Kroz `useMutation`, da istekla sesija i oduzeto pravo odmah osvježe prijavu i spisak prava.
  const { mutateAsync } = useMutation({ mutationFn: save });
  return useApiForm<QuizFormValues, QuizInput>({
    schema: quizSchema,
    defaultValues: {
      title: quiz?.title ?? "",
      type: quiz?.type,
      slug: quiz?.slug ?? "",
      isAnonymousAllowed: quiz?.isAnonymousAllowed ?? false,
      steps: quiz?.steps ?? [],
      results: quiz?.results ?? [],
    },
    onSubmit: async (input) => {
      await mutateAsync(input);
      await onSaved(input.title);
    },
    fieldByErrorKey: {
      [ErrorKey.QUIZ.SLUG_TAKEN]: "slug",
      [ErrorKey.QUIZ.SLUG_REQUIRED]: "slug",
    },
  });
}

export type QuizForm = ReturnType<typeof useQuizForm>;
