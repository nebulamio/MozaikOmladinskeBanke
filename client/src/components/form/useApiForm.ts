import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState, type FormEvent } from "react";
import { useForm, type DefaultValues, type FieldValues, type Path, type Resolver } from "react-hook-form";
import type { z } from "zod";
import { ErrorKey, isErrorKey, type ErrorKeyValue } from "@shared/constants/errorKeys.const";
import { ApiError } from "../../api/apiError";
import { getApiErrorMessage } from "../../api/getApiErrorMessage";
import { getErrorMessage } from "../../i18n/errorMessage";

interface ApiFormOptions<TInput extends FieldValues, TOutput> {
  /** Ista shema iz `shared/` kojom server provjerava zahtjev. */
  schema: z.ZodType<TOutput, TInput>;
  defaultValues: DefaultValues<TInput>;
  /** Šalje zahtjev i radi sve poslije uspjeha; bačena greška se prikazuje na formi. */
  onSubmit: (values: TOutput) => Promise<void>;
  /** Greške servera koje pripadaju jednom polju, a ne cijeloj formi. */
  fieldByErrorKey?: Partial<Record<ErrorKeyValue, Path<TInput>>>;
}

/** Forma koja se provjerava zajedničkom shemom i greške servera prikazuje uz polje na koje se odnose. */
export function useApiForm<TInput extends FieldValues, TOutput>(options: ApiFormOptions<TInput, TOutput>) {
  const { schema, defaultValues, onSubmit, fieldByErrorKey = {} } = options;
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const resolver: Resolver<TInput, unknown, TOutput> = zodResolver(schema);
  const form = useForm<TInput, unknown, TOutput>({ resolver, defaultValues });
  const { errors, isSubmitting } = form.formState;

  function showServerError(error: unknown): void {
    const fieldErrors = error instanceof ApiError ? { ...error.fields } : {};
    const errorField = error instanceof ApiError ? fieldByErrorKey[error.errorKey] : undefined;
    if (error instanceof ApiError && errorField) fieldErrors[errorField] = error.errorKey;

    const formFields = Object.entries(fieldErrors).filter(([name]) => name in form.getValues());
    if (formFields.length === 0) return setServerMessage(getApiErrorMessage(error));
    formFields.forEach(([name, message], index) => {
      form.setError(name as Path<TInput>, { message }, { shouldFocus: index === 0 });
    });
  }

  const sendValues = form.handleSubmit(
    async (values) => {
      setServerMessage(null);
      try {
        await onSubmit(values);
      } catch (error) {
        showServerError(error);
      }
    },
    () => setServerMessage(null),
  );

  // Dugme tokom slanja nije `disabled`, da ne izgubi fokus, pa se ponovno slanje zaustavlja ovdje.
  const isRunning = useRef(false);
  async function submit(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (isRunning.current) return;
    isRunning.current = true;
    try {
      await sendValues(event);
    } finally {
      isRunning.current = false;
    }
  }

  function errorOf(name: Path<TInput>): string | undefined {
    const message = form.getFieldState(name, form.formState).error?.message;
    return message !== undefined && isErrorKey(message) ? getErrorMessage(message) : undefined;
  }

  const hasFieldErrors = Object.keys(errors).length > 0;
  return {
    form,
    submit,
    errorOf,
    isPending: isSubmitting,
    /** Poruka na vrhu forme. */
    alertMessage: serverMessage ?? (hasFieldErrors ? getErrorMessage(ErrorKey.COMMON.VALIDATION_FAILED) : null),
  };
}
