import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION } from "@shared/access/catalog";
import type { QuizSubmissionAnswer, QuizSubmissionDetails, QuizSubmissionListItem } from "@shared/api/quizContract";
import { getApiErrorMessage } from "../../../api/getApiErrorMessage";
import { queryKeys } from "../../../api/queryKeys";
import { useSingleMutation } from "../../../api/useSingleMutation";
import { Alert } from "../../../components/ui/Alert";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { Detail, DetailList } from "../../../components/ui/DetailList";
import { Dialog } from "../../../components/ui/Dialog";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { PanelSection } from "../../../components/ui/PanelSection";
import { Tag } from "../../../components/ui/Tag";
import { formatDateTime } from "../../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fullName } from "../../access/fullName";
import { useCan } from "../../access/useMyAccess";
import { downloadSubmission, fetchSubmission } from "../quizzes.api";
import { pdfFileName } from "./fileNames";
import { SubmissionResult } from "./SubmissionResult";

interface SubmissionDialogProps {
  submission: QuizSubmissionListItem;
  onClose: () => void;
}

/** Jedan popunjen kviz: ko, kada, rezultat i svi odgovori. */
export function SubmissionDialog({ submission, onClose }: SubmissionDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const canExport = useCan(ACTION.QUIZ_RESULTS_EXPORT);
  const { id, user, email } = submission;
  const { data, error, refetch } = useQuery({
    queryKey: queryKeys.quizResults.details(id),
    queryFn: () => fetchSubmission(id),
  });
  const pdf = useSingleMutation(
    () => downloadSubmission(id, pdfFileName(id, user ? fullName(user) : email)),
    () => undefined,
  );

  return (
    <Dialog
      title={user ? fullName(user) : t("submission.visitor")}
      eyebrow={data?.quizTitle}
      layout="panel"
      onClose={onClose}
      footer={
        canExport && (
          <button type="button" onClick={pdf.run} aria-disabled={pdf.isPending} aria-busy={pdf.isPending} className={BUTTON_STYLE.primary}>
            {t("submission.pdf")}
          </button>
        )
      }
    >
      <Alert tone="error">{pdf.error && getApiErrorMessage(pdf.error)}</Alert>
      {data ? (
        <SubmissionContent submission={data} />
      ) : error ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : (
        <LoadingState />
      )}
    </Dialog>
  );
}

function SubmissionContent({ submission }: { submission: QuizSubmissionDetails }) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const { t: tBanks } = useTranslation(I18N_NAMESPACE.BANKS);
  const { id, user, email, bankPlace, attemptNumber, totalScore, result, createdAt, answers } = submission;
  return (
    <div className="grid gap-5">
      <DetailList>
        <Detail label={t("field.person")}>{user ? fullName(user) : t("submission.visitor")}</Detail>
        <Detail label={t("field.email")}>{email}</Detail>
        {bankPlace !== null && <Detail label={t("field.bank")}>{tBanks("name", { place: bankPlace })}</Detail>}
        <Detail label={t("field.submittedAt")}>{formatDateTime(createdAt)}</Detail>
        <Detail label={t("field.attempt")}>{attemptNumber}</Detail>
        <Detail label={t("field.result")}>
          <SubmissionResult result={result} />
        </Detail>
        <Detail label={t("field.totalScore")}>{totalScore}</Detail>
        <Detail label={t("field.submissionId")}>{id}</Detail>
      </DetailList>
      <PanelSection title={t("submission.answers", { count: answers.length })}>
        <ol className="grid gap-2">
          {answers.map((answer, index) => (
            <AnswerView key={answer.questionId} answer={answer} number={index + 1} />
          ))}
        </ol>
      </PanelSection>
    </div>
  );
}

function AnswerView({ answer, number }: { answer: QuizSubmissionAnswer; number: number }) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const { questionText, answerText, score, isFirewall } = answer;
  return (
    <li className="rounded-panel border border-divider bg-row p-3.5">
      <p className="wrap-anywhere whitespace-pre-line text-muted">
        {number}. {questionText}
      </p>
      <p className={`mt-1 wrap-anywhere whitespace-pre-line ${answerText === null ? "text-muted" : "font-semibold"}`}>
        {answerText ?? t("submission.noAnswer")}
      </p>
      {(score !== null || isFirewall) && (
        <p className="mt-1.5 flex flex-wrap gap-1.5">
          {score !== null && <Tag tone="success">{t("answer.scoreValue", { count: score })}</Tag>}
          {isFirewall && <Tag tone="danger">{t("question.isFirewall")}</Tag>}
        </p>
      )}
    </li>
  );
}
