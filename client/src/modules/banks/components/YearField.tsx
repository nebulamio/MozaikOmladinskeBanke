import type { ComponentPropsWithoutRef } from "react";
import type { FieldPath, FieldValues, UseFormRegister } from "react-hook-form";
import { Field } from "../../../components/form/Field";
import { TextArea } from "../../../components/form/TextArea";
import { TextInput } from "../../../components/form/TextInput";

interface YearFieldProps<TValues extends FieldValues>
  extends Pick<ComponentPropsWithoutRef<"input">, "type" | "inputMode" | "maxLength" | "placeholder"> {
  name: FieldPath<TValues>;
  label: string;
  form: { form: { register: UseFormRegister<TValues> }; errorOf: (name: FieldPath<TValues>) => string | undefined; isPending: boolean };
  isMultiline?: boolean;
}

/** Neobavezno polje godine; nijedno polje godine nije obavezno. Dok traje čuvanje ne može se mijenjati, a fokus ostaje. */
export function YearField<TValues extends FieldValues>(props: YearFieldProps<TValues>) {
  const { name, label, form, isMultiline = false, ...input } = props;
  return (
    <Field label={label} error={form.errorOf(name)} isRequired={false} className={isMultiline ? "sm:col-span-full" : ""}>
      {(field) =>
        isMultiline ? (
          <TextArea {...field} readOnly={form.isPending} maxLength={input.maxLength} {...form.form.register(name)} />
        ) : (
          <TextInput {...field} aria-required={undefined} autoComplete="off" readOnly={form.isPending} {...input} {...form.form.register(name)} />
        )
      }
    </Field>
  );
}
