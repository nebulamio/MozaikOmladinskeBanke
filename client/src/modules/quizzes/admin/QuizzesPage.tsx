import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION, SCREEN } from "@shared/access/catalog";
import type { QuizListItem } from "@shared/api/quizContract";
import { QUIZ_STATUS, QUIZ_TYPE } from "@shared/constants/quiz.const";
import type { QuizListQuery } from "@shared/validation/quizQuery.schema";
import { queryKeys } from "../../../api/queryKeys";
import type { Column } from "../../../components/list/DataTable";
import { FilterBar, SearchFilter, SelectFilter } from "../../../components/list/filters";
import { ListView } from "../../../components/list/ListView";
import { useListQuery } from "../../../components/list/useListQuery";
import { ICON_BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { CreateButton } from "../../../components/ui/CreateButton";
import { EyeIcon, PencilIcon, TrashIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ScreenPage } from "../../access/ScreenPage";
import { useCan } from "../../access/useMyAccess";
import { useScreenTexts } from "../../access/useScreenTexts";
import { fetchQuizzes } from "../quizzes.api";
import { QuizDialogs, type OpenQuizDialog } from "./QuizDialogs";
import { QuizStatusTag } from "./QuizTags";

const TYPES = Object.values(QUIZ_TYPE);
const STATUSES = Object.values(QUIZ_STATUS);

type QuizFilters = Pick<QuizListQuery, "q" | "type" | "status">;

export function QuizzesPage() {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const { title: screenTitle } = useScreenTexts(SCREEN.QUIZZES);
  const canEdit = useCan(ACTION.QUIZZES_EDIT);
  const canDelete = useCan(ACTION.QUIZZES_DELETE);
  const [dialog, setDialog] = useState<OpenQuizDialog | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const { query, filters, setFilters, setPage } = useListQuery<QuizFilters>();
  const list = useQuery({
    queryKey: queryKeys.quizzes.list(query),
    queryFn: () => fetchQuizzes(query),
    placeholderData: keepPreviousData,
  });

  function openDialog(next: OpenQuizDialog): void {
    setMessage(null);
    setDialog(next);
  }

  const columns: Column<QuizListItem>[] = [
    {
      key: "name",
      header: t("field.name"),
      cell: ({ title, stepCount, questionCount, isAnonymousAllowed }) => (
        <div className="min-w-0">
          <p className="font-semibold wrap-anywhere">{title}</p>
          <p className="text-hint text-muted">
            {[
              t("stepCount", { count: stepCount }),
              t("questionCount", { count: questionCount }),
              isAnonymousAllowed && t("openToVisitors"),
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
      ),
    },
    { key: "type", header: t("field.type"), cell: ({ type }) => t(`type.${type}`) },
    { key: "status", header: t("field.status"), cell: ({ status }) => <QuizStatusTag status={status} /> },
    {
      key: "operations",
      header: t("field.operations"),
      isActions: true,
      hasThreeActions: true,
      cell: (quiz) => (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => openDialog({ kind: "view", quiz })}
            aria-label={t("button.view", { title: quiz.title })}
            className={ICON_BUTTON_STYLE}
          >
            <EyeIcon />
          </button>
          {canEdit && (
            <button
              type="button"
              onClick={() => openDialog({ kind: "edit", quiz })}
              aria-label={t("button.edit", { title: quiz.title })}
              className={ICON_BUTTON_STYLE}
            >
              <PencilIcon />
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={() => openDialog({ kind: "delete", quiz })}
              aria-label={t("button.delete", { title: quiz.title })}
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
    <ScreenPage screen={SCREEN.QUIZZES} successMessage={message}>
      <FilterBar action={canEdit && <CreateButton label={t("button.create")} onClick={() => openDialog({ kind: "create" })} />}>
        <SearchFilter placeholder={t("filter.search")} onChange={(q) => setFilters({ q })} />
        <SelectFilter
          label={t("field.type")}
          emptyLabel={t("filter.allTypes")}
          options={TYPES.map((type) => ({ value: type, label: t(`type.${type}`) }))}
          value={filters.type}
          onChange={(value) => setFilters({ type: TYPES.find((type) => type === value) })}
        />
        <SelectFilter
          label={t("field.status")}
          emptyLabel={t("filter.allStatuses")}
          options={STATUSES.map((status) => ({ value: status, label: t(`status.${status}`) }))}
          value={filters.status}
          onChange={(value) => setFilters({ status: STATUSES.find((status) => status === value) })}
        />
      </FilterBar>
      <ListView caption={screenTitle} query={list} columns={columns} rowKey={({ id }) => id} onPageChange={setPage} />
      {dialog && (
        <QuizDialogs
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
