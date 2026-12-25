import { useEffect, useId } from "react";
import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { QUIZ_QUESTION_TEXT_MAX_LENGTH, QUIZ_QUESTION_TYPE } from "@shared/constants/quiz.const";
import { quizQuestionSchema, type QuizQuestionFormValues, type QuizQuestionInput } from "@shared/validation/quiz.schema";
import { Checkbox } from "../../../components/form/Checkbox";
import { Field } from "../../../components/form/Field";
import { FormDialog } from "../../../components/form/FormDialog";
import { SelectInput } from "../../../components/form/SelectInput";
import { TextArea } from "../../../components/form/TextArea";
import { useApiForm } from "../../../components/form/useApiForm";
import { useLeaveGuard } from "../../../components/ui/useLeaveGuard";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { AnswerFields } from "./AnswerFields";
import type { QuestionForm } from "./questionForm";
import type { UsedItems } from "./usedItems";

const NEW_QUESTION: QuizQuestionFormValues = {
  id: null,
  text: "",
  type: QUIZ_QUESTION_TYPE.SINGLE,
  isScoring: true,
  isFirewall: false,
  isBigFive: false,
  answers: [],
};

const CHECKBOX_LABEL_STYLE =
  "flex min-h-touch cursor-pointer items-center gap-2.5 has-aria-disabled:cursor-not-allowed has-aria-disabled:text-muted";

interface QuestionDialogProps {
  /** Izostavljeno za novo pitanje. */
  question?: QuizQuestionFormValues;
  title: string;
  eyebrow: string;
  usedItems: UsedItems;
  /** Upisuje pitanje u formu kviza; sam kviz se čuva posebno. */
  onApply: (question: QuizQuestionFormValues) => void;
  onClose: () => void;
}

export function QuestionDialog({ question = NEW_QUESTION, title, eyebrow, usedItems, onApply, onClose }: QuestionDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const questionForm: QuestionForm = useApiForm<QuizQuestionFormValues, QuizQuestionInput>({
    schema: quizQuestionSchema,
    defaultValues: question,
    // Uneseno, a ne provjereno: slobodan tekst u formi čuva odgovore, da se vrate ako pitanje opet postane izbor.
    onSubmit: async () => onApply(questionForm.form.getValues()),
  });
  const { form, submit, errorOf, isPending, alertMessage } = questionForm;
  const { control, register, setValue, getValues } = form;
  const [type, isBigFive] = useWatch({ control, name: ["type", "isBigFive"] });
  const { setHasChanges, leave, question: leaveQuestion } = useLeaveGuard();
  const { isDirty } = form.formState;
  const lockId = useId();
  // `aria-disabled`, jer `disabled` u ovoj formi briše vrijednost.
  const lock = isBigFive ? { "aria-disabled": true, "aria-describedby": lockId } : {};
  useEffect(() => setHasChanges(isDirty), [isDirty, setHasChanges]);

  function changeType(next: string): void {
    form.clearErrors();
    if (next === QUIZ_QUESTION_TYPE.TEXT) {
      setValue("isFirewall", false);
      setValue("isBigFive", false);
      return;
    }
    // Pitanje uvezeno iz starog sistema kao slobodan tekst ima sve odgovore sakrivene.
    const answers = getValues("answers");
    if (answers.every(({ isVisible }) => !isVisible)) {
      setValue(
        "answers",
        answers.map((answer) => ({ ...answer, isVisible: true })),
      );
    }
  }

  function changeBigFive(isChecked: boolean): void {
    if (!isChecked) return;
    setValue("isFirewall", true);
    setValue("isScoring", false);
  }

  return (
    <>
      <FormDialog
        title={title}
        eyebrow={eyebrow}
        submitLabel={t("question.apply")}
        onSubmit={submit}
        isPending={isPending}
        alertMessage={alertMessage}
        className="grid gap-5"
        onClose={() => leave(onClose)}
      >
        <Field label={t("question.text")} error={errorOf("text")}>
          {(field) => (
            <TextArea {...field} aria-required="true" maxLength={QUIZ_QUESTION_TEXT_MAX_LENGTH} {...register("text")} />
          )}
        </Field>
        <Field label={t("question.type")} error={errorOf("type")} className="sm:max-w-form">
          {(field) => (
            <SelectInput
              {...field}
              options={Object.values(QUIZ_QUESTION_TYPE).map((value) => ({ value, label: t(`questionType.${value}`) }))}
              {...register("type", { onChange: (event) => changeType(event.target.value) })}
            />
          )}
        </Field>
        <div>
          <div className="flex flex-wrap gap-x-6">
            <label className={CHECKBOX_LABEL_STYLE}>
              <Checkbox {...register("isScoring", { onChange: () => isBigFive && setValue("isScoring", false) })} {...lock} />
              {t("question.isScoring")}
            </label>
            {type === QUIZ_QUESTION_TYPE.SINGLE && (
              <>
                <label className={CHECKBOX_LABEL_STYLE}>
                  <Checkbox {...register("isFirewall", { onChange: () => isBigFive && setValue("isFirewall", true) })} {...lock} />
                  {t("question.isFirewall")}
                </label>
                <label className={CHECKBOX_LABEL_STYLE}>
                  <Checkbox {...register("isBigFive", { onChange: (event) => changeBigFive(event.target.checked) })} />
                  {t("question.isBigFive")}
                </label>
              </>
            )}
          </div>
          {isBigFive && (
            <p id={lockId} className="text-hint text-muted">
              {t("question.bigFiveLock")}
            </p>
          )}
        </div>
        {type === QUIZ_QUESTION_TYPE.SINGLE && <AnswerFields questionForm={questionForm} usedItems={usedItems} />}
      </FormDialog>
      {leaveQuestion}
    </>
  );
}
