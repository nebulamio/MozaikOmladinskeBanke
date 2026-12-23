import { useId, useLayoutEffect, useRef } from "react";
import { get, useController, type FieldValues, type Path } from "react-hook-form";
import { FieldError } from "../../../components/form/FieldLabel";
import { getFieldErrorMessage } from "../../../i18n/errorMessage";
import { usePageContentState } from "./PageContentContext";

interface EditableTextProps<T extends FieldValues> {
  name: Path<T>;
  as: "h1" | "h2" | "h3" | "p";
  /** Naziv polja za čitač ekrana i prazno polje. */
  label: string;
  /** Smije ostati prazno. */
  isOptional?: boolean;
  className?: string;
}

/** Tekst na stranici; u uređivanju je na istom mjestu polje istog izgleda. Prazan tekst se posjetiocu ne prikazuje. */
export function EditableText<T extends FieldValues>(props: EditableTextProps<T>) {
  const { name, as: Tag, className = "" } = props;
  const { content, isEditing } = usePageContentState();
  if (isEditing) return <TextEditor {...props} />;
  const text: string = get(content, name);
  return text === "" ? null : <Tag className={`wrap-anywhere ${className}`}>{text}</Tag>;
}

function TextEditor<T extends FieldValues>({ name, label, isOptional = false, className = "" }: EditableTextProps<T>) {
  const errorId = useId();
  const element = useRef<HTMLTextAreaElement | null>(null);
  const { field, fieldState } = useController<T>({ name });
  const error = getFieldErrorMessage(fieldState.error?.message);

  // Visina prati tekst, i kad se širina ekrana promijeni.
  useLayoutEffect(() => {
    const area = element.current;
    if (!area) return;
    const fit = () => {
      area.style.height = "auto";
      area.style.height = `${area.scrollHeight + area.offsetHeight - area.clientHeight}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [field.value]);

  return (
    <div className={className}>
      <textarea
        {...field}
        ref={(area) => {
          element.current = area;
          field.ref(area);
        }}
        rows={1}
        aria-label={label}
        placeholder={isOptional ? label : `${label} *`}
        aria-required={!isOptional}
        aria-invalid={Boolean(error)}
        aria-describedby={error && errorId}
        // Novi red se na stranici ne vidi, pa se ni ne upisuje.
        onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
        className="block w-full resize-none overflow-hidden rounded-field border-2 border-dashed border-field bg-card px-2 py-1 text-ink [font:inherit] [text-align:inherit] placeholder:text-muted aria-invalid:border-danger"
      />
      {/* Svijetla podloga, da se greška čita i na tamnoj cjelini. */}
      <div className={error ? "mt-2 rounded-field bg-danger-soft px-2 py-1" : ""}>
        <FieldError id={errorId} message={error} />
      </div>
    </div>
  );
}
