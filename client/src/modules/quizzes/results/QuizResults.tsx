import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ACTION } from "@shared/access/catalog";
import type { QuizSubmissionQuiz } from "@shared/api/quizContract";
import { QUIZ_RESPONDENT, QUIZ_RESULT_TYPE, QUIZ_TYPE } from "@shared/constants/quiz.const";
import type { QuizSubmissionFilter } from "@shared/validation/quizQuery.schema";
import { getApiErrorMessage } from "../../../api/getApiErrorMessage";
import { useSingleMutation } from "../../../api/useSingleMutation";
import { DateRangeFilter } from "../../../components/list/DateRangeFilter";
import { FilterBar, SearchFilter, SelectFilter } from "../../../components/list/filters";
import { useListQuery } from "../../../components/list/useListQuery";
import { Alert } from "../../../components/ui/Alert";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { ViewSwitch } from "../../../components/ui/ViewSwitch";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useCan } from "../../access/useMyAccess";
import { downloadSubmissions } from "../quizzes.api";
import { excelFileName } from "./fileNames";
import { QuizStatsView } from "./QuizStatsView";
import { SubmissionList } from "./SubmissionList";

const RESPONDENTS = Object.values(QUIZ_RESPONDENT);
const RESULT_TYPES = Object.values(QUIZ_RESULT_TYPE);

/** Vrijednost je i ključ teksta u katalogu. */
const VIEW = { LIST: "list", STATS: "stats" } as const;
type View = (typeof VIEW)[keyof typeof VIEW];

interface QuizResultsProps {
  quizzes: readonly QuizSubmissionQuiz[];
  firstQuiz: QuizSubmissionQuiz;
}

/** Popunjeni kvizovi i analitika jednog kviza, uz iste filtere. */
export function QuizResults({ quizzes, firstQuiz }: QuizResultsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const { t: tBanks } = useTranslation(I18N_NAMESPACE.BANKS);
  const canExport = useCan(ACTION.QUIZ_RESULTS_EXPORT);
  const [view, setView] = useState<View>(VIEW.LIST);
  const { query, filters, setFilters, setPage } = useListQuery<QuizSubmissionFilter>({ quizId: firstQuiz.id });
  const quiz = quizzes.find(({ id }) => id === filters.quizId) ?? firstQuiz;
  const hasBanks = quiz.type === QUIZ_TYPE.RECRUITMENT;
  const excel = useSingleMutation(
    () => downloadSubmissions(filters, excelFileName(quiz.title)),
    () => undefined,
  );

  return (
    <>
      <ViewSwitch
        label={t("submission.views")}
        views={Object.values(VIEW).map((value) => ({ value, label: t(`submission.view.${value}`) }))}
        value={view}
        onChange={setView}
      />
      <FilterBar
        action={
          canExport && (
            <button
              type="button"
              onClick={excel.run}
              aria-disabled={excel.isPending}
              aria-busy={excel.isPending}
              className={BUTTON_STYLE.primary}
            >
              {t("submission.excel")}
            </button>
          )
        }
      >
        <SelectFilter
          label={t("field.quiz")}
          isWide
          options={quizzes.map(({ id, title }) => ({ value: String(id), label: title }))}
          value={String(quiz.id)}
          // Banke su drugačije u svakom kvizu.
          onChange={(value) => setFilters({ quizId: Number(value), bankId: undefined })}
        />
        <SearchFilter placeholder={t("filter.searchPerson")} onChange={(q) => setFilters({ q })} />
        <SelectFilter
          label={t("field.respondent")}
          emptyLabel={t("filter.allRespondents")}
          options={RESPONDENTS.map((value) => ({ value, label: t(`respondent.${value}`) }))}
          value={filters.respondent}
          onChange={(value) => setFilters({ respondent: RESPONDENTS.find((respondent) => respondent === value) })}
        />
        {hasBanks && (
          <SelectFilter
            label={t("field.bank")}
            emptyLabel={t("filter.allBanks")}
            options={quiz.banks.map(({ id, place }) => ({ value: String(id), label: tBanks("name", { place }) }))}
            value={filters.bankId?.toString()}
            onChange={(value) => setFilters({ bankId: value === undefined ? undefined : Number(value) })}
          />
        )}
        <SelectFilter
          label={t("field.result")}
          emptyLabel={t("filter.allResults")}
          options={RESULT_TYPES.map((value) => ({ value, label: t(`resultType.${value}`) }))}
          value={filters.resultType}
          onChange={(value) => setFilters({ resultType: RESULT_TYPES.find((type) => type === value) })}
        />
        <DateRangeFilter
          label={t("field.submittedAt")}
          from={filters.submittedFrom}
          to={filters.submittedTo}
          onChange={({ from, to }) => setFilters({ submittedFrom: from, submittedTo: to })}
        />
      </FilterBar>
      {excel.error && (
        <div className="px-3.5 pt-3.5">
          <Alert tone="error">{getApiErrorMessage(excel.error)}</Alert>
        </div>
      )}
      {view === VIEW.LIST ? (
        <SubmissionList query={query} hasBanks={hasBanks} onPageChange={setPage} />
      ) : (
        <QuizStatsView filter={filters} />
      )}
    </>
  );
}
