import { useTranslation } from "react-i18next";
import type { QuizDetails, QuizQuestionDetails } from "@shared/api/quizContract";
import { QUIZ_QUESTION_TYPE, QUIZ_TYPE, quizPath } from "@shared/constants/quiz.const";
import { getMaxTotalScore } from "@shared/quiz/quizScore";
import { Detail, DetailList } from "../../../components/ui/DetailList";
import { PanelSection } from "../../../components/ui/PanelSection";
import { Tag } from "../../../components/ui/Tag";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { QuestionTags, QuizStatusTag, ResultTypeTag } from "./QuizTags";

const CARD_STYLE = "rounded-panel border border-divider bg-row p-3.5";

/** Cijeli sadržaj kviza, s bodovima i oznakama koje osoba koja popunjava ne vidi. */
export function QuizContentView({ quiz }: { quiz: QuizDetails }) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const { t: tCommon } = useTranslation();
  const { t: tBanks } = useTranslation(I18N_NAMESPACE.BANKS);
  const { type, status, slug, isAnonymousAllowed, banks, steps, results } = quiz;
  const maxTotal = getMaxTotalScore(steps.flatMap(({ questions }) => questions));

  return (
    <>
      <DetailList>
        <Detail label={t("field.type")}>{t(`type.${type}`)}</Detail>
        <Detail label={t("field.status")}>
          <QuizStatusTag status={status} />
        </Detail>
        <Detail label={t("field.slug")}>{slug === null ? tCommon("list.none") : quizPath(slug)}</Detail>
        <Detail label={t("field.visitors")}>{t(isAnonymousAllowed ? "yes" : "no")}</Detail>
        {type === QUIZ_TYPE.RECRUITMENT && (
          <Detail label={t("field.banks")} isWide>
            {banks.map(({ place }) => tBanks("name", { place })).join(", ") || tCommon("list.none")}
          </Detail>
        )}
      </DetailList>
      {steps.map((step, index) => (
        <PanelSection key={step.id} title={`${t("step.name", { number: index + 1 })}: ${step.title}`}>
          {step.questions.length === 0 && <p className="text-muted">{t("step.empty")}</p>}
          <ol className="grid gap-2">
            {step.questions.map((question, questionIndex) => (
              <QuestionView key={question.id} question={question} number={questionIndex + 1} />
            ))}
          </ol>
        </PanelSection>
      ))}
      <PanelSection title={t("section.results")}>
        <p className="mb-2 text-muted">{results.length === 0 ? t("result.empty") : t("result.maxTotal", { total: maxTotal })}</p>
        <ul className="grid gap-2">
          {results.map(({ id, name, minScore, maxScore, description, type: resultType }) => (
            <li key={id} className={CARD_STYLE}>
              <p className="flex flex-wrap items-center gap-2 font-semibold">
                <span className="min-w-0 wrap-anywhere">{name}</span>
                <Tag tone="neutral">{t("result.range", { min: minScore, max: maxScore })}</Tag>
                {resultType && <ResultTypeTag type={resultType} />}
              </p>
              {description && <p className="mt-1 wrap-anywhere whitespace-pre-line text-muted">{description}</p>}
            </li>
          ))}
        </ul>
      </PanelSection>
    </>
  );
}

function QuestionView({ question, number }: { question: QuizQuestionDetails; number: number }) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const isText = question.type === QUIZ_QUESTION_TYPE.TEXT;
  return (
    <li className={CARD_STYLE}>
      <p className="font-semibold wrap-anywhere whitespace-pre-line">
        {number}. {question.text}
      </p>
      <p className="mt-1 flex flex-wrap gap-1.5">
        {isText && <Tag tone="neutral">{t("questionType.text")}</Tag>}
        <QuestionTags {...question} />
      </p>
      {!isText && (
        <ol className="mt-2 grid gap-1 border-t border-soft pt-2">
          {question.answers.map(({ id, text, score, isVisible }, index) => (
            <li key={id} className="flex flex-wrap items-center gap-2">
              <span className="min-w-0 flex-1 wrap-anywhere">
                {index + 1}. {text}
              </span>
              {!isVisible && <Tag tone="warning">{t("answer.hidden")}</Tag>}
              <span className="text-hint whitespace-nowrap text-muted">{t("answer.scoreValue", { count: score })}</span>
            </li>
          ))}
        </ol>
      )}
    </li>
  );
}
