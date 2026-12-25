import { useMutation } from "@tanstack/react-query";
import type { ArticleCategoryDetails } from "@shared/api/articleContract";
import { ARTICLE_CATEGORY_SORT_ORDER, ARTICLE_STATUS } from "@shared/constants/article.const";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { articleCategorySchema, type ArticleCategoryFormValues, type ArticleCategoryInput } from "@shared/validation/article.schema";
import { useApiForm } from "../../../components/form/useApiForm";

interface CategoryFormOptions {
  /** Izostavljeno za novu kategoriju. */
  category?: ArticleCategoryDetails;
  save: (input: ArticleCategoryInput) => Promise<unknown>;
  onSaved: (name: string) => Promise<void>;
}

export function useCategoryForm({ category, save, onSaved }: CategoryFormOptions) {
  // Kroz `useMutation`, da istekla sesija i oduzeto pravo odmah osvježe prijavu i spisak prava.
  const { mutateAsync } = useMutation({ mutationFn: save });
  return useApiForm<ArticleCategoryFormValues, ArticleCategoryInput>({
    schema: articleCategorySchema,
    defaultValues: {
      name: category?.name ?? "",
      slug: category?.slug ?? "",
      description: category?.description ?? "",
      icon: category?.icon ?? "",
      sortOrder: String(category?.sortOrder ?? ARTICLE_CATEGORY_SORT_ORDER.DEFAULT),
      status: category?.status ?? ARTICLE_STATUS.DRAFT,
    },
    onSubmit: async (input) => {
      await mutateAsync(input);
      await onSaved(input.name);
    },
    fieldByErrorKey: {
      [ErrorKey.ARTICLE_CATEGORY.NAME_TAKEN]: "name",
      [ErrorKey.ARTICLE_CATEGORY.SLUG_TAKEN]: "slug",
    },
  });
}

export type CategoryForm = ReturnType<typeof useCategoryForm>;
