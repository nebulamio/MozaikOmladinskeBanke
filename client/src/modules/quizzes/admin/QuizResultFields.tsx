import { useRef, useState } from "react";
import { useFieldArray, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  QUIZ_RESULT_DESCRIPTION_MAX_LENGTH,
  QUIZ_RESULT_NAME_MAX_LENGTH,
  QUIZ_RESULT_TYPE,
} from "@shared/constants/quiz.const";
import { getMaxTotalScore } from "@shared/quiz/quizScore";
import { Field } from "../../../components/form/Field";
import { preventEnterSubmit } from "../../../components/form/preventEnterSubmit";
import { SelectInput } from "../../../components/form/SelectInput";
import { TextArea } from "../../../components/form/TextArea";
import { TextInput } from "../../../components/form/TextInput";
import { useAnnounce } from "../../../components/ui/Announcer";
import { BUTTON_STYLE, ICON_BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { PlusIcon, TrashIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import type { UsedItems } from "./usedItems";
import type { QuizForm } from "./useQuizForm";

interface QuizResultFieldsProps {
  quizForm: QuizForm;
  usedItems: UsedItems;
}

/** Rasponi zbira i šta koji znači. */
export function QuizResultFields({ quizForm, usedItems }: QuizResultFieldsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const { form, errorOf, isPending } = quizForm;
  const { control, register } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "results", keyName: "key" });
  const steps = useWatch({ control, name: "steps" });
  const [message, setMessage] = useState("");
  const addButton = useRef<HTMLButtonElement>(null);
  useAnnounce(message);

  // Preklapanje zavisi od svih raspona, pa se poslije izmjene jednog provjere i ostali.
  const rangeFields = fields.flatMap((_, index) => [`results.${index}.minScore` as const, `results.${index}.maxScore` as const]);
  const maxTotal = getMaxTotalScore(
    steps.flatMap(({ questions }) =>
      questions.map(({ type, answers }) => ({
        type,
        answers: answers.map(({ score, isVisible }) => ({ score: Number(score), isVisible })),
      })),
    ),
  );

  return (
    <div className="grid gap-4">
      <p className="text-muted">{t("result.maxTotal", { total: maxTotal })}</p>
      {fields.map(({ key, id }, index) => {
        const name = `results.${index}` as const;
        return (
          <section
            key={key}
            role="group"
            aria-label={t("result.number", { number: index + 1 })}
            className="grid gap-3 rounded-panel border border-divider bg-row p-3.5 sm:grid-cols-3"
          >
            <div className="flex items-start gap-1.5 sm:col-span-full">
              <Field label={t("result.name")} error={errorOf(`${name}.name`)} className="flex-1">
                {(field) => (
                  <TextInput
                    {...field}
                    autoComplete="off"
                    readOnly={isPending}
                    maxLength={QUIZ_RESULT_NAME_MAX_LENGTH}
                    onKeyDown={preventEnterSubmit}
                    {...register(`${name}.name`)}
                  />
                )}
              </Field>
              {!usedItems.hasResult(id) && (
                <button
                  type="button"
                  onClick={() => {
                    remove(index);
                    setMessage(t("result.removed"));
                    addButton.current?.focus();
                  }}
                  aria-label={t("result.delete", { number: index + 1 })}
                  className={`mt-6 ${ICON_BUTTON_STYLE}`}
                >
                  <TrashIcon />
                </button>
              )}
            </div>
            {(["minScore", "maxScore"] as const).map((bound) => (
              <Field key={bound} label={t(`result.${bound}`)} error={errorOf(`${name}.${bound}`)}>
                {(field) => (
                  <TextInput
                    {...field}
                    autoComplete="off"
                    inputMode="numeric"
                    readOnly={isPending}
                    onKeyDown={preventEnterSubmit}
                    {...register(`${name}.${bound}`, { deps: rangeFields })}
                  />
                )}
              </Field>
            ))}
            <Field label={t("result.type")} error={errorOf(`${name}.type`)} isRequired={false}>
              {(field) => (
                <SelectInput
                  {...field}
                  aria-label={undefined}
                  aria-required={undefined}
                  placeholder={t("result.noType")}
                  options={Object.values(QUIZ_RESULT_TYPE).map((value) => ({ value, label: t(`resultType.${value}`) }))}
                  {...register(`${name}.type`)}
                />
              )}
            </Field>
            <Field
              label={t("result.description")}
              error={errorOf(`${name}.description`)}
              isRequired={false}
              className="sm:col-span-full"
            >
              {(field) => (
                <TextArea
                  {...field}
                  readOnly={isPending}
                  maxLength={QUIZ_RESULT_DESCRIPTION_MAX_LENGTH}
                  {...register(`${name}.description`)}
                />
              )}
            </Field>
          </section>
        );
      })}
      <div>
        <button
          ref={addButton}
          type="button"
          onClick={() =>
            append(
              { id: null, name: "", minScore: "", maxScore: "", description: "", type: "" },
              { focusName: `results.${fields.length}.name` },
            )
          }
          className={BUTTON_STYLE.secondary}
        >
          <PlusIcon className="size-4" />
          {t("result.add")}
        </button>
      </div>
    </div>
  );
}
