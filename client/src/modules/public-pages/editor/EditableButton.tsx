import { useTranslation } from "react-i18next";
import { get, useController, type FieldValues, type Path } from "react-hook-form";
import { Link } from "wouter";
import { isInternalLink } from "@shared/validation/pageContent.schema";
import { Field } from "../../../components/form/Field";
import { TextInput } from "../../../components/form/TextInput";
import { getFieldErrorMessage } from "../../../i18n/errorMessage";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { usePageContentState } from "./PageContentContext";

interface EditableButtonProps<T extends FieldValues> {
  labelName: Path<T>;
  linkName: Path<T>;
  className: string;
}

/** Dugme s linkom; u uređivanju su na njegovom mjestu polja za tekst i link. */
export function EditableButton<T extends FieldValues>({ labelName, linkName, className }: EditableButtonProps<T>) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const { content, isEditing } = usePageContentState();
  if (isEditing) {
    return (
      <div className="grid w-full max-w-page gap-3 rounded-panel border-2 border-dashed border-field bg-card p-3 text-left text-ink sm:grid-cols-2">
        <ButtonField<T> name={labelName} label={t("field.buttonLabel")} />
        <ButtonField<T> name={linkName} label={t("field.buttonLink")} />
      </div>
    );
  }

  const label: string = get(content, labelName);
  const link: string = get(content, linkName);
  return isInternalLink(link) ? (
    <Link href={link} className={className}>
      {label}
    </Link>
  ) : (
    <a href={link} className={className}>
      {label}
    </a>
  );
}

function ButtonField<T extends FieldValues>({ name, label }: { name: Path<T>; label: string }) {
  const { field, fieldState } = useController<T>({ name });
  return (
    <Field label={label} error={getFieldErrorMessage(fieldState.error?.message)}>
      {(control) => <TextInput {...control} {...field} />}
    </Field>
  );
}
