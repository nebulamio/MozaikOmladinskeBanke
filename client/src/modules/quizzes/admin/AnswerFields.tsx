import { useRef, useState, type KeyboardEvent } from "react";
import { useFieldArray } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { QUIZ_ANSWER_TEXT_MAX_LENGTH } from "@shared/constants/quiz.const";
import type { QuizAnswerFormValues } from "@shared/validation/quiz.schema";
import { Checkbox } from "../../../components/form/Checkbox";
import { Field } from "../../../components/form/Field";
import { FieldError } from "../../../components/form/FieldLabel";
import { preventEnterSubmit } from "../../../components/form/preventEnterSubmit";
import { TextInput } from "../../../components/form/TextInput";
import { useAnnounce } from "../../../components/ui/Announcer";
import { BUTTON_STYLE, ICON_BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, TrashIcon } from "../../../components/ui/icons";
import { SectionTitle } from "../../../components/ui/SectionTitle";
import { getFieldErrorMessage } from "../../../i18n/errorMessage";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import type { QuestionForm } from "./questionForm";
import type { UsedItems } from "./usedItems";

const createAnswer = (): QuizAnswerFormValues => ({ id: null, text: "", score: "0", isVisible: true });

interface AnswerFieldsProps {
  questionForm: QuestionForm;
  usedItems: UsedItems;
}

/** Ponuđeni odgovori; redoslijed je važan i za Big Five, gdje četvrti odgovor eliminiše. */
export function AnswerFields({ questionForm, usedItems }: AnswerFieldsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const { form, errorOf } = questionForm;
  const { control, register } = form;
  const { fields, append, insert, move, remove } = useFieldArray({ control, name: "answers", keyName: "key" });
  const [message, setMessage] = useState("");
  const addButton = useRef<HTMLButtonElement>(null);
  useAnnounce(message);
  const { answers: listError } = form.formState.errors;
  const listMessage = getFieldErrorMessage(listError?.root?.message ?? listError?.message);

  function addBelow(event: KeyboardEvent<HTMLInputElement>, index: number): void {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    event.preventDefault();
    insert(index + 1, createAnswer(), { focusName: `answers.${index + 1}.text` });
  }

  function moveTo(from: number, to: number): void {
    move(from, to);
    setMessage(t("answer.moved", { number: to + 1 }));
  }

  return (
    <section>
      <SectionTitle>{t("answer.list")}</SectionTitle>
      <ol className="grid gap-3">
        {fields.map(({ key, id }, index) => {
          const number = index + 1;
          return (
            <li key={key}>
              <div
                role="group"
                aria-label={t("answer.text", { number })}
                className="flex flex-wrap items-start gap-x-3 gap-y-1 rounded-panel border border-divider bg-row p-3"
              >
                <Field label={t("answer.text", { number })} error={errorOf(`answers.${index}.text`)} className="min-w-52 flex-1">
                  {(field) => (
                    <TextInput
                      {...field}
                      autoComplete="off"
                      maxLength={QUIZ_ANSWER_TEXT_MAX_LENGTH}
                      onKeyDown={(event) => addBelow(event, index)}
                      {...register(`answers.${index}.text`)}
                    />
                  )}
                </Field>
                <Field label={t("answer.score")} error={errorOf(`answers.${index}.score`)} className="w-24">
                  {(field) => (
                    <TextInput
                      {...field}
                      autoComplete="off"
                      inputMode="numeric"
                      onKeyDown={preventEnterSubmit}
                      {...register(`answers.${index}.score`)}
                    />
                  )}
                </Field>
                <div className="flex flex-wrap items-center gap-x-1 sm:mt-6">
                  <label className="mr-2 flex min-h-touch cursor-pointer items-center gap-2.5 md:min-h-control">
                    <Checkbox {...register(`answers.${index}.isVisible`)} />
                    {t("answer.isVisible")}
                  </label>
                  <button
                    type="button"
                    aria-disabled={index === 0}
                    onClick={() => index > 0 && moveTo(index, index - 1)}
                    aria-label={t("answer.moveUp", { number })}
                    className={ICON_BUTTON_STYLE}
                  >
                    <ArrowUpIcon />
                  </button>
                  <button
                    type="button"
                    aria-disabled={number === fields.length}
                    onClick={() => number < fields.length && moveTo(index, index + 1)}
                    aria-label={t("answer.moveDown", { number })}
                    className={ICON_BUTTON_STYLE}
                  >
                    <ArrowDownIcon />
                  </button>
                  {!usedItems.hasAnswer(id) && (
                    <button
                      type="button"
                      onClick={() => {
                        remove(index);
                        setMessage(t("answer.removed"));
                        addButton.current?.focus();
                      }}
                      aria-label={t("answer.delete", { number })}
                      className={ICON_BUTTON_STYLE}
                    >
                      <TrashIcon />
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      <div role="alert" className="my-2">
        <FieldError message={listMessage} />
      </div>
      <button ref={addButton} type="button" onClick={() => append(createAnswer(), { focusName: `answers.${fields.length}.text` })} className={BUTTON_STYLE.secondary}>
        <PlusIcon className="size-4" />
        {t("answer.add")}
      </button>
    </section>
  );
}
