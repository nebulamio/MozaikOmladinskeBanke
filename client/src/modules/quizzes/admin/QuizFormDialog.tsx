import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { QuizDetails } from "@shared/api/quizContract";
import type { QuizQuestionFormValues } from "@shared/validation/quiz.schema";
import { tidySlug } from "../../../components/form/tidySlug";
import { FormDialog } from "../../../components/form/FormDialog";
import { PanelSection } from "../../../components/ui/PanelSection";
import { useLeaveGuard } from "../../../components/ui/useLeaveGuard";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useScreenTexts } from "../../access/useScreenTexts";
import { QuestionDialog } from "./QuestionDialog";
import { QuizBasicFields } from "./QuizBasicFields";
import { QuizResultFields } from "./QuizResultFields";
import { QuizStepFields } from "./QuizStepFields";
import { quizSlugForm } from "./quizSlugForm";
import { getUsedItems } from "./usedItems";
import type { QuizForm } from "./useQuizForm";

/** Mjesto pitanja u formi; novo pitanje ide na kraj sekcije. */
export interface QuestionPlace {
  stepIndex: number;
  /** `null`: novo pitanje. */
  questionIndex: number | null;
}

interface QuizFormDialogProps {
  title: string;
  quizForm: QuizForm;
  /** Izostavljeno za novi kviz. */
  quiz?: QuizDetails;
  onClose: () => void;
}

export function QuizFormDialog({ title, quizForm, quiz, onClose }: QuizFormDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const { title: screenTitle } = useScreenTexts(SCREEN.QUIZZES);
  const { form, submit, isPending, alertMessage } = quizForm;
  const [edited, setEdited] = useState<QuestionPlace | null>(null);
  const [usedItems] = useState(() => getUsedItems(quiz));
  const { setHasChanges, leave, question } = useLeaveGuard();
  const { isDirty } = form.formState;
  useEffect(() => setHasChanges(isDirty), [isDirty, setHasChanges]);

  function applyQuestion({ stepIndex, questionIndex }: QuestionPlace, changed: QuizQuestionFormValues): void {
    const name = `steps.${stepIndex}.questions` as const;
    const questions = form.getValues(name);
    form.setValue(
      name,
      questionIndex === null ? [...questions, changed] : questions.map((item, index) => (index === questionIndex ? changed : item)),
      { shouldDirty: true },
    );
    form.clearErrors("steps");
    setEdited(null);
  }

  return (
    <>
      <FormDialog
        title={title}
        eyebrow={screenTitle}
        onSubmit={(event) => {
          tidySlug(quizSlugForm(quizForm));
          return submit(event);
        }}
        isPending={isPending}
        alertMessage={alertMessage}
        className="grid gap-7"
        onClose={() => leave(onClose)}
      >
        <PanelSection title={t("section.basic")}>
          <QuizBasicFields quizForm={quizForm} isNew={quiz === undefined} />
        </PanelSection>
        {usedItems.hasAny && <p className="rounded-field bg-surface px-3 py-2.5">{t("form.usedItems")}</p>}
        <PanelSection title={t("section.steps")}>
          <QuizStepFields quizForm={quizForm} usedItems={usedItems} onEditQuestion={setEdited} />
        </PanelSection>
        <PanelSection title={t("section.results")}>
          <QuizResultFields quizForm={quizForm} usedItems={usedItems} />
        </PanelSection>
      </FormDialog>
      {edited && (
        <QuestionDialog
          question={edited.questionIndex === null ? undefined : form.getValues(`steps.${edited.stepIndex}.questions.${edited.questionIndex}`)}
          title={edited.questionIndex === null ? t("question.new") : t("question.name", { number: edited.questionIndex + 1 })}
          eyebrow={form.getValues(`steps.${edited.stepIndex}.title`) || t("step.name", { number: edited.stepIndex + 1 })}
          usedItems={usedItems}
          onApply={(changed) => applyQuestion(edited, changed)}
          onClose={() => setEdited(null)}
        />
      )}
      {question}
    </>
  );
}
