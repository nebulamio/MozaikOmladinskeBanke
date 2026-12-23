import { useId, useLayoutEffect, useRef, type CSSProperties } from "react";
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
  /** Boja i debljina koje je osoba izabrala. */
  style?: CSSProperties;
}

/** Tekst na stranici; u uređivanju je na istom mjestu polje istog izgleda. Prazan tekst se posjetiocu ne prikazuje. */
export function EditableText(props: EditableTextProps) {
  return useIsEditing() ? <TextEditor {...props} /> : <TextView {...props} />;
}

function TextView({ name, as: Tag, className = "", style }: EditableTextProps) {
  const text = usePageValue<string>(name);
  return text === "" ? null : <Tag className={`wrap-anywhere ${className}`} style={style}>{text}</Tag>;
}

function TextEditor({ name, label, isOptional = false, className = "", style }: EditableTextProps) {
  const errorId = useId();
  const element = useRef<HTMLTextAreaElement | null>(null);
  const { field, error } = usePageField(name);

  // Visina prati tekst, i kad se širina promijeni ili se prozor s poljem tek otvori.
  useLayoutEffect(() => {
    const area = element.current;
    if (!area) return;
    const fit = () => {
      area.style.height = "auto";
      area.style.height = `${area.scrollHeight + area.offsetHeight - area.clientHeight}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(area);
    return () => observer.disconnect();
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
        style={style && { ...style, backgroundColor: "transparent" }}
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
