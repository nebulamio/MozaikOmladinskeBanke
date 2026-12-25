import { useTranslation } from "react-i18next";
import { QUIZ_RESULT_TYPE, QUIZ_STATUS, type QuizResultType, type QuizStatus } from "@shared/constants/quiz.const";
import { Tag } from "../../../components/ui/Tag";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

const STATUS_TONE = {
  [QUIZ_STATUS.DRAFT]: "warning",
  [QUIZ_STATUS.PUBLISHED]: "success",
  [QUIZ_STATUS.ARCHIVED]: "neutral",
} as const satisfies Record<QuizStatus, string>;

const RESULT_TONE = {
  [QUIZ_RESULT_TYPE.YES]: "success",
  [QUIZ_RESULT_TYPE.MAYBE]: "warning",
  [QUIZ_RESULT_TYPE.NO]: "danger",
} as const satisfies Record<QuizResultType, string>;

export function QuizStatusTag({ status }: { status: QuizStatus }) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  return (
    <Tag tone={STATUS_TONE[status]} hasDot>
      {t(`status.${status}`)}
    </Tag>
  );
}

export function ResultTypeTag({ type }: { type: QuizResultType }) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  return <Tag tone={RESULT_TONE[type]}>{t(`resultType.${type}`)}</Tag>;
}

interface QuestionFlags {
  isScoring: boolean;
  isFirewall: boolean;
  isBigFive: boolean;
}

/** Oznake pitanja koje utiču na zbir i eliminaciju. */
export function QuestionTags({ isScoring, isFirewall, isBigFive }: QuestionFlags) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  return (
    <>
      {isScoring && <Tag tone="success">{t("question.isScoring")}</Tag>}
      {isFirewall && <Tag tone="danger">{t("question.isFirewall")}</Tag>}
      {isBigFive && <Tag tone="warning">{t("question.isBigFive")}</Tag>}
    </>
  );
}
