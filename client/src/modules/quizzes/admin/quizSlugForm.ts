import type { SlugForm } from "../../../components/form/useFollowingSlug";
import type { QuizForm } from "./useQuizForm";

/** Adresa kviza za zajednička pravila adrese; prazna adresa nacrta je u formi prazan tekst. */
export const quizSlugForm = ({ form }: QuizForm): SlugForm => ({
  formState: form.formState,
  getValues: (name) => form.getValues(name) ?? "",
  setValue: form.setValue,
});
