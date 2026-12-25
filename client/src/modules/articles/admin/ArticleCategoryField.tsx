import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useController } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { ARTICLE_STATUS } from "@shared/constants/article.const";
import { queryKeys } from "../../../api/queryKeys";
import { Checkbox } from "../../../components/form/Checkbox";
import { FieldGroup } from "../../../components/form/FieldGroup";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fetchArticleCategoryOptions } from "../articles.api";
import { ArticleStatusTag } from "./ArticleStatusTag";
import type { ArticleForm } from "./useArticleForm";

/** Kategorije članka; nude se i neobjavljene, sa svojim statusom. */
export function ArticleCategoryField({ articleForm }: { articleForm: ArticleForm }) {
  const { t } = useTranslation(I18N_NAMESPACE.ARTICLES);
  const { control, setValue } = articleForm.form;
  const { field } = useController({ control, name: "categoryIds" });
  const { data: categories, error, isFetching, refetch } = useQuery({
    queryKey: queryKeys.articles.categoryOptions,
    queryFn: fetchArticleCategoryOptions,
  });
  const selectedIds: readonly number[] = field.value;

  // Kategorija obrisana dok je forma otvorena nema svoju kvačicu, pa se iz izbora skida sama. `setValue`, jer bi
  // `onChange` obrisao i poruku servera koja to objašnjava.
  useEffect(() => {
    if (!categories || isFetching || error) return;
    const kept = selectedIds.filter((id) => categories.some((category) => category.id === id));
    if (kept.length !== selectedIds.length) setValue("categoryIds", kept, { shouldDirty: true });
  }, [categories, isFetching, error, selectedIds, setValue]);

  return (
    <FieldGroup
      label={t("field.categories")}
      error={articleForm.errorOf("categoryIds")}
      isRequired={false}
      className="sm:col-span-full"
    >
      {(group) => {
        if (!categories) return error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />;
        if (categories.length === 0) return <p className="text-muted">{t("form.noCategories")}</p>;
        return (
          <ul className="grid gap-x-4 sm:grid-cols-2">
            {categories.map(({ id, name, status }, index) => (
              <li key={id}>
                <label className="flex min-h-touch cursor-pointer items-center gap-2.5">
                  <Checkbox
                    {...group}
                    ref={index === 0 ? field.ref : undefined}
                    checked={selectedIds.includes(id)}
                    onChange={(event) =>
                      field.onChange(event.target.checked ? [...selectedIds, id] : selectedIds.filter((selected) => selected !== id))
                    }
                  />
                  <span className="min-w-0 wrap-anywhere">{name}</span>
                  {status !== ARTICLE_STATUS.PUBLISHED && <ArticleStatusTag status={status} />}
                </label>
              </li>
            ))}
          </ul>
        );
      }}
    </FieldGroup>
  );
}
