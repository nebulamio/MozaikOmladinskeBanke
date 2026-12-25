import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION, SCREEN } from "@shared/access/catalog";
import type { ArticleListItem } from "@shared/api/articleContract";
import { articlePath } from "@shared/constants/article.const";
import type { ArticleListQuery } from "@shared/validation/articleQuery.schema";
import { queryKeys } from "../../../api/queryKeys";
import type { Column } from "../../../components/list/DataTable";
import { DateRangeFilter } from "../../../components/list/DateRangeFilter";
import { FilterBar, SearchFilter, SelectFilter } from "../../../components/list/filters";
import { ListView } from "../../../components/list/ListView";
import { useListQuery } from "../../../components/list/useListQuery";
import { ICON_BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { CreateButton } from "../../../components/ui/CreateButton";
import { EyeIcon, PencilIcon, TrashIcon } from "../../../components/ui/icons";
import { Tag } from "../../../components/ui/Tag";
import { formatDate } from "../../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ScreenPage } from "../../access/ScreenPage";
import { useCan } from "../../access/useMyAccess";
import { useScreenTexts } from "../../access/useScreenTexts";
import { fetchArticleCategoryOptions, fetchArticles } from "../articles.api";
import { ArticleDialogs, type OpenArticleDialog } from "./ArticleDialogs";
import { ArticleStatusTag } from "./ArticleStatusTag";
import { useStatusOptions } from "./useStatusOptions";

type ArticleFilters = Pick<ArticleListQuery, "q" | "categoryId" | "status" | "createdFrom" | "createdTo">;

export function ArticlesPage() {
  const { t } = useTranslation(I18N_NAMESPACE.ARTICLES);
  const { t: tCommon } = useTranslation();
  const { title: screenTitle } = useScreenTexts(SCREEN.ARTICLES);
  const canEdit = useCan(ACTION.ARTICLES_EDIT);
  const canDelete = useCan(ACTION.ARTICLES_DELETE);
  const [dialog, setDialog] = useState<OpenArticleDialog | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const { query, filters, setFilters, setPage } = useListQuery<ArticleFilters>();
  const list = useQuery({
    queryKey: queryKeys.articles.list(query),
    queryFn: () => fetchArticles(query),
    placeholderData: keepPreviousData,
  });
  const categories = useQuery({ queryKey: queryKeys.articles.categoryOptions, queryFn: fetchArticleCategoryOptions });
  const statusOptions = useStatusOptions();

  function openDialog(next: OpenArticleDialog): void {
    setMessage(null);
    setDialog(next);
  }

  const columns: Column<ArticleListItem>[] = [
    {
      key: "title",
      header: t("field.title"),
      cell: ({ title, slug }) => (
        <div className="min-w-0">
          <p className="font-semibold wrap-anywhere">{title}</p>
          <p className="text-hint wrap-anywhere text-muted">{slug}</p>
        </div>
      ),
    },
    {
      key: "categories",
      header: t("field.categories"),
      cell: ({ categories: assigned }) =>
        assigned.length === 0 ? (
          tCommon("list.none")
        ) : (
          <ul className="flex min-w-0 flex-wrap gap-1">
            {assigned.map(({ id, name }) => (
              <li key={id} className="min-w-0">
                <Tag tone="neutral">
                  <span className="min-w-0 wrap-anywhere">{name}</span>
                </Tag>
              </li>
            ))}
          </ul>
        ),
    },
    { key: "status", header: t("field.status"), cell: ({ status }) => <ArticleStatusTag status={status} /> },
    { key: "createdAt", header: t("field.createdAt"), cell: ({ createdAt }) => <span className="whitespace-nowrap">{formatDate(createdAt)}</span> },
    {
      key: "operations",
      header: t("field.operations"),
      isActions: true,
      hasThreeActions: true,
      cell: (article) => (
        <div className="flex justify-end">
          <a
            href={articlePath(article.slug)}
            target="_blank"
            rel="noopener"
            aria-label={t("button.open", { title: article.title })}
            className={ICON_BUTTON_STYLE}
          >
            <EyeIcon />
          </a>
          {canEdit && (
            <button
              type="button"
              onClick={() => openDialog({ kind: "edit", article })}
              aria-label={t("button.edit", { title: article.title })}
              className={ICON_BUTTON_STYLE}
            >
              <PencilIcon />
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={() => openDialog({ kind: "delete", article })}
              aria-label={t("button.delete", { title: article.title })}
              className={ICON_BUTTON_STYLE}
            >
              <TrashIcon />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <ScreenPage screen={SCREEN.ARTICLES} successMessage={message}>
      <FilterBar
        action={canEdit && <CreateButton label={t("button.createArticle")} onClick={() => openDialog({ kind: "create" })} />}
      >
        <SearchFilter placeholder={t("filter.articleSearch")} onChange={(q) => setFilters({ q })} />
        <SelectFilter
          label={t("field.category")}
          emptyLabel={t("filter.allCategories")}
          options={(categories.data ?? []).map(({ id, name }) => ({ value: String(id), label: name }))}
          value={filters.categoryId?.toString()}
          onChange={(value) => setFilters({ categoryId: value === undefined ? undefined : Number(value) })}
        />
        <SelectFilter
          label={t("field.status")}
          emptyLabel={t("filter.allStatuses")}
          options={statusOptions}
          value={filters.status}
          onChange={(value) => setFilters({ status: statusOptions.find((option) => option.value === value)?.value })}
        />
        <DateRangeFilter
          label={t("field.createdAt")}
          from={filters.createdFrom}
          to={filters.createdTo}
          onChange={({ from, to }) => setFilters({ createdFrom: from, createdTo: to })}
        />
      </FilterBar>
      <ListView caption={screenTitle} query={list} columns={columns} rowKey={({ id }) => id} onPageChange={setPage} />
      {dialog && (
        <ArticleDialogs
          open={dialog}
          onClose={() => setDialog(null)}
          onDone={(done) => {
            // Zahtjev može završiti i kad je njegov dijalog već zatvoren; tada drugi dijalog ostaje otvoren.
            setDialog((current) => (current === dialog ? null : current));
            setMessage(done);
          }}
        />
      )}
    </ScreenPage>
  );
}
