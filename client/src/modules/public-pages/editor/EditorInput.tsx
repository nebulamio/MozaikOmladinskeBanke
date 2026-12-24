import { Field } from "../../../components/form/Field";
import { preventEnterSubmit } from "../../../components/form/preventEnterSubmit";
import { TextInput } from "../../../components/form/TextInput";
import { usePageField } from "./usePageField";

interface EditorInputProps {
  name: string;
  label: string;
  isOptional?: boolean;
  placeholder?: string;
}

/** Polje za podatak koji se na stranici ne vidi kao tekst: link, adresa videa, opis slike. */
export function EditorInput({ name, label, isOptional = false, placeholder }: EditorInputProps) {
  const { field, error } = usePageField(name);
  return (
    <Field label={label} error={error} isRequired={!isOptional}>
      {(control) => <TextInput {...control} {...field} aria-required={!isOptional} placeholder={placeholder} onKeyDown={preventEnterSubmit} />}
    </Field>
  );
}
