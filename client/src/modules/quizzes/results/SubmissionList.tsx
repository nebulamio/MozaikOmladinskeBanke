import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { QuizSubmissionListItem } from "@shared/api/quizContract";
import type { QuizSubmissionListQuery } from "@shared/validation/quizQuery.schema";
import { queryKeys } from "../../../api/queryKeys";
import type { Column } from "../../../components/list/DataTable";
import { ListView } from "../../../components/list/ListView";
import { ICON_BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { EyeIcon } from "../../../components/ui/icons";
import { formatDateTime } from "../../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fullName } from "../../access/fullName";
import { useScreenTexts } from "../../access/useScreenTexts";
import { fetchSubmissions } from "../quizzes.api";
import { SubmissionDialog } from "./SubmissionDialog";
import { SubmissionResult } from "./SubmissionResult";

interface SubmissionListProps {
  query: Partial<QuizSubmissionListQuery>;
  /** Bar jedna osoba je u ovom kvizu birala banku. */
  hasBanks: boolean;
  onPageChange: (page: number) => void;
}

export function SubmissionList({ query, hasBanks, onPageChange }: SubmissionListProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const { t: tCommon } = useTranslation();
  const { t: tBanks } = useTranslation(I18N_NAMESPACE.BANKS);
  const { title } = useScreenTexts(SCREEN.QUIZ_RESULTS);
  const [viewed, setViewed] = useState<QuizSubmissionListItem | null>(null);
  const list = useQuery({
    queryKey: queryKeys.quizResults.list(query),
    queryFn: () => fetchSubmissions(query),
    placeholderData: keepPreviousData,
  });

  const bankColumn: Column<QuizSubmissionListItem> = {
    key: "bank",
    header: t("field.bank"),
    cell: ({ bankPlace }) => (bankPlace === null ? tCommon("list.none") : tBanks("name", { place: bankPlace })),
  };
  const columns: Column<QuizSubmissionListItem>[] = [
    {
      key: "person",
      header: t("field.person"),
      cell: ({ user, email }) => (
        <div className="min-w-0">
          <p className="font-semibold wrap-anywhere">{user ? fullName(user) : t("submission.visitor")}</p>
          <p className="text-hint wrap-anywhere text-muted">{email}</p>
        </div>
      ),
    },
    ...(hasBanks ? [bankColumn] : []),
    { key: "attempt", header: t("field.attempt"), cell: ({ attemptNumber }) => attemptNumber },
    { key: "totalScore", header: t("field.totalScore"), cell: ({ totalScore }) => totalScore },
    { key: "result", header: t("field.result"), cell: ({ result }) => <SubmissionResult result={result} /> },
    { key: "createdAt", header: t("field.submittedAt"), cell: ({ createdAt }) => formatDateTime(createdAt) },
    {
      key: "operations",
      header: t("field.operations"),
      isActions: true,
      cell: (submission) => (
        <button
          type="button"
          onClick={() => setViewed(submission)}
          aria-label={t("submission.open", {
            name: submission.user ? fullName(submission.user) : submission.email,
            attempt: submission.attemptNumber,
          })}
          className={ICON_BUTTON_STYLE}
        >
          <EyeIcon />
        </button>
      ),
    },
  ];

  return (
    <>
      <ListView caption={title} query={list} columns={columns} rowKey={({ id }) => id} onPageChange={onPageChange} />
      {viewed && <SubmissionDialog submission={viewed} onClose={() => setViewed(null)} />}
    </>
  );
}
