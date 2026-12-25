import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION, SCREEN } from "@shared/access/catalog";
import type { ArticleCategoryListItem } from "@shared/api/articleContract";
import type { ArticleCategoryListQuery } from "@shared/validation/articleQuery.schema";
import { queryKeys } from "../../../api/queryKeys";
import type { Column } from "../../../components/list/DataTable";
import { DateRangeFilter } from "../../../components/list/DateRangeFilter";
import { FilterBar, SearchFilter, SelectFilter } from "../../../components/list/filters";
import { ListView } from "../../../components/list/ListView";
import { useListQuery } from "../../../components/list/useListQuery";
import { ICON_BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { CreateButton } from "../../../components/ui/CreateButton";
import { PencilIcon, TrashIcon } from "../../../components/ui/icons";
import { formatDate } from "../../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ScreenPage } from "../../access/ScreenPage";
import { useCan } from "../../access/useMyAccess";
import { useScreenTexts } from "../../access/useScreenTexts";
import { ContentIconView } from "../../public-pages/content/ContentIconView";
import { fetchCategories } from "../articles.api";
import { ArticleStatusTag } from "./ArticleStatusTag";
import { CategoryDialogs, type OpenCategoryDialog } from "./CategoryDialogs";
import { useStatusOptions } from "./useStatusOptions";

type CategoryFilters = Pick<ArticleCategoryListQuery, "q" | "status" | "createdFrom" | "createdTo">;

export function ArticleCategoriesPage() {
  const { t } = useTranslation(I18N_NAMESPACE.ARTICLES);
  const { title: screenTitle } = useScreenTexts(SCREEN.ARTICLE_CATEGORIES);
  const canEdit = useCan(ACTION.ARTICLE_CATEGORIES_EDIT);
  const canDelete = useCan(ACTION.ARTICLE_CATEGORIES_DELETE);
  const [dialog, setDialog] = useState<OpenCategoryDialog | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const { query, filters, setFilters, setPage } = useListQuery<CategoryFilters>();
  const list = useQuery({
    queryKey: queryKeys.articles.categoryList(query),
    queryFn: () => fetchCategories(query),
    placeholderData: keepPreviousData,
  });
  const statusOptions = useStatusOptions();

  function openDialog(next: OpenCategoryDialog): void {
    setMessage(null);
    setDialog(next);
  }

  const columns: Column<ArticleCategoryListItem>[] = [
    {
      key: "name",
      header: t("field.name"),
      cell: ({ name, slug, icon }) => (
        <div className="flex min-w-0 items-center gap-2.5">
          {icon && <ContentIconView value={icon} />}
          <div className="min-w-0">
            <p className="font-semibold wrap-anywhere">{name}</p>
            <p className="text-hint wrap-anywhere text-muted">{slug}</p>
          </div>
        </div>
      ),
    },
    { key: "status", header: t("field.status"), cell: ({ status }) => <ArticleStatusTag status={status} /> },
    { key: "sortOrder", header: t("field.sortOrder"), cell: ({ sortOrder }) => sortOrder },
    { key: "createdAt", header: t("field.createdAt"), cell: ({ createdAt }) => <span className="whitespace-nowrap">{formatDate(createdAt)}</span> },
  ];
  if (canEdit || canDelete) {
    columns.push({
      key: "operations",
      header: t("field.operations"),
      isActions: true,
      cell: (category) => (
        <div className="flex justify-end">
          {canEdit && (
            <button
              type="button"
              onClick={() => openDialog({ kind: "edit", category })}
              aria-label={t("button.edit", { title: category.name })}
              className={ICON_BUTTON_STYLE}
            >
              <PencilIcon />
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={() => openDialog({ kind: "delete", category })}
              aria-label={t("button.delete", { title: category.name })}
              className={ICON_BUTTON_STYLE}
            >
              <TrashIcon />
            </button>
          )}
        </div>
      ),
    });
  }

  return (
    <ScreenPage screen={SCREEN.ARTICLE_CATEGORIES} successMessage={message}>
      <FilterBar
        action={canEdit && <CreateButton label={t("button.createCategory")} onClick={() => openDialog({ kind: "create" })} />}
      >
        <SearchFilter placeholder={t("filter.categorySearch")} onChange={(q) => setFilters({ q })} />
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
        <CategoryDialogs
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
