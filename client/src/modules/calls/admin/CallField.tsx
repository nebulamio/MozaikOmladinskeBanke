import type { ComponentPropsWithoutRef } from "react";
import type { Path } from "react-hook-form";
import type { CallFormValues } from "@shared/validation/call.schema";
import { Field } from "../../../components/form/Field";
import { TextInput } from "../../../components/form/TextInput";
import type { CallForm } from "./useCallForm";

interface CallFieldProps extends Pick<ComponentPropsWithoutRef<"input">, "type" | "inputMode" | "maxLength" | "min" | "max"> {
  name: Path<CallFormValues>;
  label: string;
  callForm: CallForm;
  isRequired?: boolean;
  /** Polja čija greška zavisi i od ovog polja, npr. kraj perioda od početka. */
  deps?: Path<CallFormValues>[];
  hint?: string;
  className?: string;
}

/** Objašnjenje ispod polja. */
export const CallHint = ({ children }: { children: string }) => (
  <p className="text-hint wrap-anywhere text-muted">{children}</p>
);

/** Polje poziva u jednom redu. Dok traje čuvanje ne može se mijenjati, a fokus ostaje. */
export function CallField({ name, label, callForm, isRequired = false, deps, hint, className, ...input }: CallFieldProps) {
  const { form, errorOf, isPending } = callForm;
  return (
    <Field
      label={label}
      error={errorOf(name)}
      isRequired={isRequired}
      description={hint && <CallHint>{hint}</CallHint>}
      className={className}
    >
      {(field) => (
        <TextInput
          {...field}
          aria-required={isRequired || undefined}
          autoComplete="off"
          readOnly={isPending}
          {...input}
          {...form.register(name, { deps })}
        />
      )}
    </Field>
  );
}
