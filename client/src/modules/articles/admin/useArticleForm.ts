import { useMutation } from "@tanstack/react-query";
import type { ArticleDetails } from "@shared/api/articleContract";
import { ARTICLE_STATUS } from "@shared/constants/article.const";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { articleSchema, type ArticleFormValues, type ArticleInput } from "@shared/validation/article.schema";
import { useApiForm } from "../../../components/form/useApiForm";

interface ArticleFormOptions {
  /** Izostavljeno za novi članak. */
  article?: ArticleDetails;
  save: (input: ArticleInput) => Promise<unknown>;
  onSaved: (title: string) => Promise<void>;
}

export function useArticleForm({ article, save, onSaved }: ArticleFormOptions) {
  // Kroz `useMutation`, da istekla sesija i oduzeto pravo odmah osvježe prijavu i spisak prava.
  const { mutateAsync } = useMutation({ mutationFn: save });
  return useApiForm<ArticleFormValues, ArticleInput>({
    schema: articleSchema,
    defaultValues: {
      title: article?.title ?? "",
      slug: article?.slug ?? "",
      shortDescription: article?.shortDescription ?? "",
      status: article?.status ?? ARTICLE_STATUS.DRAFT,
      image: article?.image ?? null,
      categoryIds: article?.categoryIds ?? [],
    },
    onSubmit: async (input) => {
      await mutateAsync(input);
      await onSaved(input.title);
    },
    fieldByErrorKey: {
      [ErrorKey.ARTICLE.SLUG_TAKEN]: "slug",
      [ErrorKey.ARTICLE.CATEGORY_UNAVAILABLE]: "categoryIds",
      [ErrorKey.IMAGE.NOT_FOUND]: "image",
    },
  });
}

export type ArticleForm = ReturnType<typeof useArticleForm>;
