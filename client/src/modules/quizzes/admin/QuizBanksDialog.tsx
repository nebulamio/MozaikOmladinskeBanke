import { useMutation, useQuery } from "@tanstack/react-query";
import { useController } from "react-hook-form";
import { useTranslation } from "react-i18next";
import type { QuizBank, QuizDetails } from "@shared/api/quizContract";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { quizBanksSchema, type QuizBanksInput } from "@shared/validation/quiz.schema";
import { queryKeys } from "../../../api/queryKeys";
import { Checkbox } from "../../../components/form/Checkbox";
import { FieldGroup } from "../../../components/form/FieldGroup";
import { FormDialog } from "../../../components/form/FormDialog";
import { useApiForm } from "../../../components/form/useApiForm";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fetchQuizBankOptions, saveQuizBanks } from "../quizzes.api";

interface QuizBanksDialogProps {
  quiz: QuizDetails;
  onSaved: () => Promise<void>;
  onClose: () => void;
}

/** Banke u koje se osoba kroz kviz može prijaviti. */
export function QuizBanksDialog({ quiz, onSaved, onClose }: QuizBanksDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const { mutateAsync } = useMutation({ mutationFn: (input: QuizBanksInput) => saveQuizBanks(quiz.id, input) });
  const options = useQuery({
    queryKey: queryKeys.quizzes.bankOptions(quiz.id),
    queryFn: () => fetchQuizBankOptions(quiz.id),
  });
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<QuizBanksInput, QuizBanksInput>({
    schema: quizBanksSchema,
    defaultValues: { bankIds: quiz.banks.map(({ id }) => id), version: quiz.version },
    onSubmit: async (input) => {
      await mutateAsync(input);
      await onSaved();
    },
    fieldByErrorKey: {
      [ErrorKey.QUIZ.BANKS_REQUIRED]: "bankIds",
      [ErrorKey.QUIZ.BANK_NOT_AVAILABLE]: "bankIds",
    },
  });
  const { field } = useController({ control: form.control, name: "bankIds" });

  return (
    <FormDialog
      title={t("banks.title")}
      eyebrow={quiz.title}
      onSubmit={submit}
      isPending={isPending}
      isLoading={!options.data}
      alertMessage={alertMessage}
      onClose={onClose}
    >
      {options.data ? (
        <BankChoice banks={options.data} field={field} error={errorOf("bankIds")} />
      ) : options.error ? (
        <LoadError error={options.error} onRetry={() => void options.refetch()} />
      ) : (
        <LoadingState />
      )}
    </FormDialog>
  );
}

interface BankChoiceProps {
  banks: readonly QuizBank[];
  field: { value: number[]; onChange: (ids: number[]) => void; onBlur: () => void; ref: (element: HTMLElement | null) => void };
  error: string | undefined;
}

function BankChoice({ banks, field, error }: BankChoiceProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZZES);
  const { t: tBanks } = useTranslation(I18N_NAMESPACE.BANKS);
  if (banks.length === 0) return <p className="text-muted">{t("banks.empty")}</p>;
  return (
    <FieldGroup label={t("field.banks")} error={error}>
      {(group) => (
        <ul className="grid rounded-field border border-field sm:grid-cols-2">
          {banks.map(({ id, place }, index) => (
            <li key={id} className="border-b border-soft">
              <label className="flex min-h-touch cursor-pointer items-center gap-2.5 px-3 py-1.5 has-checked:bg-surface">
                <Checkbox
                  {...group}
                  ref={index === 0 ? field.ref : undefined}
                  checked={field.value.includes(id)}
                  onChange={({ target }) =>
                    field.onChange(target.checked ? [...field.value, id] : field.value.filter((chosen) => chosen !== id))
                  }
                  onBlur={field.onBlur}
                />
                <span className="min-w-0 wrap-anywhere">{tBanks("name", { place })}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </FieldGroup>
  );
}
