import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useFieldArray, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { QUIZ_QUESTION_TYPE, QUIZ_STEP_TITLE_MAX_LENGTH } from "@shared/constants/quiz.const";
import type { QuizQuestionFormValues } from "@shared/validation/quiz.schema";
import { Field } from "../../../components/form/Field";
import { FieldError } from "../../../components/form/FieldLabel";
import { preventEnterSubmit } from "../../../components/form/preventEnterSubmit";
import { TextInput } from "../../../components/form/TextInput";
import { useAnnounce } from "../../../components/ui/Announcer";
import { BUTTON_STYLE, ICON_BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { PencilIcon, PlusIcon, TrashIcon } from "../../../components/ui/icons";
import { Tag } from "../../../components/ui/Tag";
import { getFieldErrorMessage } from "../../../i18n/errorMessage";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { QuestionTags } from "./QuizTags";
import type { UsedItems } from "./usedItems";
import type { QuizForm } from "./useQuizForm";

/** Mjesto pitanja u formi; novo pitanje ide na kraj sekcije. */
export interface QuestionPlace {
  stepIndex: number;
  /** `null`: novo pitanje. */
  questionIndex: number | null;
}

interface QuizStepFieldsProps {
  quizForm: QuizForm;
  usedItems: UsedItems;
  onEditQuestion: (place: QuestionPlace) => void;
}

/** Sekcije s pitanjima. Pitanje se uređuje u svom prozoru, pa i dug kviz ostaje pregledan. */
export function QuizStepFields({ quizForm, usedItems, onEditQuestion }: QuizStepFieldsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const { form, errorOf, isPending } = quizForm;
  const { control, register } = form;
  // `keyName`: sekcija ima svoj `id`, koji bi `useFieldArray` inače prepisao.
  const { fields, append, remove } = useFieldArray({ control, name: "steps", keyName: "key" });
  const steps = useWatch({ control, name: "steps" });
  const [deletedIndex, setDeletedIndex] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const addButton = useRef<HTMLButtonElement>(null);
  useAnnounce(message);
  const { steps: listError } = form.formState.errors;
  const listMessage = getFieldErrorMessage(listError?.root?.message ?? listError?.message);

  function removeStep(index: number): void {
    remove(index);
    setMessage(t("step.removed"));
    addButton.current?.focus();
  }

  function removeQuestion(stepIndex: number, questionIndex: number): void {
    const name = `steps.${stepIndex}.questions` as const;
    form.setValue(
      name,
      form.getValues(name).filter((_, index) => index !== questionIndex),
      { shouldDirty: true },
    );
    setMessage(t("question.removed"));
    document.getElementById(addQuestionId(stepIndex))?.focus();
  }

  const addQuestionId = (stepIndex: number) => `add-question-${stepIndex}`;

  return (
    <div className="grid gap-4">
      {fields.map(({ key }, stepIndex) => {
        const questions = steps[stepIndex]?.questions ?? [];
        const canDelete = !questions.some(({ id }) => usedItems.hasQuestion(id));
        return (
          <section
            key={key}
            role="group"
            aria-label={t("step.name", { number: stepIndex + 1 })}
            className="grid gap-3 rounded-panel border border-divider bg-row p-3.5"
          >
            <div className="flex items-start gap-1.5">
              <Field
                label={t("step.title", { number: stepIndex + 1 })}
                error={errorOf(`steps.${stepIndex}.title`)}
                className="flex-1"
              >
                {(field) => (
                  <TextInput
                    {...field}
                    autoComplete="off"
                    readOnly={isPending}
                    maxLength={QUIZ_STEP_TITLE_MAX_LENGTH}
                    onKeyDown={preventEnterSubmit}
                    {...register(`steps.${stepIndex}.title`)}
                  />
                )}
              </Field>
              {canDelete && (
                <button
                  type="button"
                  onClick={() => (questions.length > 0 ? setDeletedIndex(stepIndex) : removeStep(stepIndex))}
                  aria-label={t("step.delete", { number: stepIndex + 1 })}
                  className={`mt-6 ${ICON_BUTTON_STYLE}`}
                >
                  <TrashIcon />
                </button>
              )}
            </div>
            {questions.length === 0 ? (
              <p className="text-muted">{t("step.empty")}</p>
            ) : (
              <ol className="grid gap-2">
                {questions.map((question, questionIndex) => (
                  <QuestionRow
                    // Pitanje nema drugi stalan ključ dok se ne sačuva, a red nema vlastito stanje.
                    key={questionIndex}
                    question={question}
                    number={questionIndex + 1}
                    onEdit={() => onEditQuestion({ stepIndex, questionIndex })}
                    onDelete={
                      usedItems.hasQuestion(question.id) ? undefined : () => removeQuestion(stepIndex, questionIndex)
                    }
                  />
                ))}
              </ol>
            )}
            <div>
              <button
                id={addQuestionId(stepIndex)}
                type="button"
                aria-label={t("question.addTo", { number: stepIndex + 1 })}
                onClick={() => onEditQuestion({ stepIndex, questionIndex: null })}
                className={BUTTON_STYLE.secondary}
              >
                <PlusIcon className="size-4" />
                {t("question.add")}
              </button>
            </div>
          </section>
        );
      })}
      <div role="alert">
        <FieldError message={listMessage} />
      </div>
      <div>
        <button
          ref={addButton}
          type="button"
          onClick={() => append({ id: null, title: "", questions: [] })}
          className={BUTTON_STYLE.secondary}
        >
          <PlusIcon className="size-4" />
          {t("step.add")}
        </button>
      </div>
      {deletedIndex !== null && (
        <ConfirmDialog
          title={t("step.deleteTitle")}
          text={t("step.deleteText")}
          confirmLabel={t("step.deleteConfirm")}
          isDangerous
          onConfirm={async () => undefined}
          onDone={() => {
            // Pitanje se zatvara prvo: dok je otvoreno, ostatak forme ne može dobiti fokus.
            flushSync(() => setDeletedIndex(null));
            removeStep(deletedIndex);
          }}
          onClose={() => setDeletedIndex(null)}
        />
      )}
    </div>
  );
}

interface QuestionRowProps {
  question: QuizQuestionFormValues;
  number: number;
  onEdit: () => void;
  /** Izostavljeno za pitanje iz popunjenog kviza. */
  onDelete?: () => void;
}

function QuestionRow({ question, number, onEdit, onDelete }: QuestionRowProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const { text, type, answers } = question;
  return (
    <li className="flex items-start justify-between gap-2 rounded-field border border-divider bg-card py-1.5 pr-1 pl-3.5">
      <div className="min-w-0 py-1.5">
        <p className="font-semibold wrap-anywhere whitespace-pre-line">
          {number}. {text}
        </p>
        <p className="mt-1 flex flex-wrap gap-1.5">
          <Tag tone="neutral">
            {type === QUIZ_QUESTION_TYPE.TEXT ? t("questionType.text") : t("question.answerCount", { count: answers.length })}
          </Tag>
          <QuestionTags {...question} />
        </p>
      </div>
      <div className="flex shrink-0">
        <button type="button" onClick={onEdit} aria-label={t("question.edit", { number })} className={ICON_BUTTON_STYLE}>
          <PencilIcon />
        </button>
        {onDelete && (
          <button type="button" onClick={onDelete} aria-label={t("question.delete", { number })} className={ICON_BUTTON_STYLE}>
            <TrashIcon />
          </button>
        )}
      </div>
    </li>
  );
}
