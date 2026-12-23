import { useId, useLayoutEffect, useRef } from "react";
import { FieldErrorBox } from "./FieldErrorBox";
import { useIsEditing, usePageValue } from "./PageContentContext";
import { usePageField } from "./usePageField";

interface EditableTextProps {
  /** Putanja u sadržaju stranice. */
  name: string;
  as: "h1" | "h2" | "h3" | "h4" | "h5" | "p" | "span";
  /** Naziv polja za čitač ekrana i prazno polje. */
  label: string;
  /** Smije ostati prazno. */
  isOptional?: boolean;
  className?: string;
}

/** Tekst na stranici; u uređivanju je na istom mjestu polje istog izgleda. Prazan tekst se posjetiocu ne prikazuje. */
export function EditableText(props: EditableTextProps) {
  return useIsEditing() ? <TextEditor {...props} /> : <TextView {...props} />;
}

function TextView({ name, as: Tag, className = "" }: EditableTextProps) {
  const text = usePageValue<string>(name);
  return text === "" ? null : <Tag className={`wrap-anywhere ${className}`}>{text}</Tag>;
}

function TextEditor({ name, label, isOptional = false, className = "" }: EditableTextProps) {
  const errorId = useId();
  const element = useRef<HTMLTextAreaElement | null>(null);
  const { field, error } = usePageField(name);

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
      <FieldErrorBox id={errorId} message={error} />
    </div>
  );
}
